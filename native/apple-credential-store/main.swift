// Copyright (c) 2026 The Orbit Authors
// SPDX-License-Identifier: Apache-2.0

import Foundation
import LocalAuthentication
import Security

private struct Request: Decodable {
    let appId: String
    let profileId: String
    let op: String
    let key: String
    let value: String?
}

private struct Reply: Encodable {
    let status: String
    let value: String?

    init(_ status: String, value: String? = nil) {
        self.status = status
        self.value = value
    }
}

private func isIdentifier(_ value: String) -> Bool {
    !value.isEmpty && value.utf8.count <= 128 && value.utf8.allSatisfy {
        (48...57).contains($0) || (65...90).contains($0) || (97...122).contains($0)
            || [45, 46, 95].contains($0)
    }
}

private func reply(_ status: OSStatus) -> Reply {
    switch status {
    case errSecSuccess: Reply("ok")
    case errSecInteractionNotAllowed: Reply("locked")
    case errSecAuthFailed, errSecMissingEntitlement, errSecUserCanceled: Reply("denied")
    default: Reply("unavailable")
    }
}

private func execute(_ request: Request) -> Reply {
    guard isIdentifier(request.appId), isIdentifier(request.profileId), isIdentifier(request.key)
    else { return Reply("invalid-input") }

    let context = LAContext()
    context.interactionNotAllowed = true
    let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecUseDataProtectionKeychain as String: true,
        kSecUseAuthenticationContext as String: context,
        kSecAttrSynchronizable as String: false,
        kSecAttrService as String: "orbit.credentials." + request.appId,
        kSecAttrAccount as String: request.profileId + ":" + request.key
    ]
    switch request.op {
    case "get":
        guard request.value == nil else { return Reply("invalid-input") }
        var lookup = query
        lookup[kSecReturnData as String] = true
        lookup[kSecMatchLimit as String] = kSecMatchLimitOne
        var result: CFTypeRef?
        let status = SecItemCopyMatching(lookup as CFDictionary, &result)
        if status == errSecItemNotFound { return Reply("not-found") }
        guard status == errSecSuccess else { return reply(status) }
        guard let data = result as? Data, (1...16_384).contains(data.count),
              let value = String(data: data, encoding: .utf8)
        else { return Reply("unavailable") }
        return Reply("ok", value: value)
    case "set":
        guard let value = request.value, (1...16_384).contains(value.utf8.count)
        else { return Reply("invalid-input") }
        let attributes = [kSecValueData as String: Data(value.utf8)]
        let status = SecItemUpdate(query as CFDictionary, attributes as CFDictionary)
        if status != errSecItemNotFound { return reply(status) }
        var item = query
        item[kSecValueData as String] = Data(value.utf8)
        item[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        let added = SecItemAdd(item as CFDictionary, nil)
        if added == errSecDuplicateItem {
            return reply(SecItemUpdate(query as CFDictionary, attributes as CFDictionary))
        }
        return reply(added)
    case "delete":
        guard request.value == nil else { return Reply("invalid-input") }
        let status = SecItemDelete(query as CFDictionary)
        return status == errSecItemNotFound ? Reply("ok") : reply(status)
    default:
        return Reply("invalid-input")
    }
}

private func readRequest() throws -> Request? {
    var input = Data()
    while let chunk = try FileHandle.standardInput.read(upToCount: 8192), !chunk.isEmpty {
        input.append(chunk)
        if input.count > 131_072 { return nil }
    }
    return try JSONDecoder().decode(Request.self, from: input)
}

private func handleRequest() -> Reply {
    guard let request = try? readRequest() else { return Reply("invalid-input") }
    return execute(request)
}

do {
    let encoded = try JSONEncoder().encode(handleRequest())
    try FileHandle.standardOutput.write(contentsOf: encoded)
} catch {
    // Do not print request data or platform error descriptions.
    exit(EXIT_FAILURE)
}
