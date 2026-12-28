#pragma once
#include <cstdint>
#include <optional>
#include <string>
#include <utility>
#include <vector>
namespace DPI {
class SNIExtractor {
public:
    static std::optional<std::string> extract(const uint8_t* p, size_t n);
    static bool isTLSClientHello(const uint8_t* p, size_t n);
    static std::vector<std::pair<uint16_t,std::string>> extractExtensions(const uint8_t* p, size_t n);
private:
    static constexpr uint8_t CONTENT_TYPE_HANDSHAKE=0x16, HANDSHAKE_CLIENT_HELLO=1, SNI_TYPE_HOSTNAME=0;
    static constexpr uint16_t EXTENSION_SNI=0;
    static uint16_t readUint16BE(const uint8_t* d);
    static uint32_t readUint24BE(const uint8_t* d);
};
struct HTTPHostExtractor { static bool isHTTPRequest(const uint8_t*, size_t); static std::optional<std::string> extract(const uint8_t*, size_t); };
struct DNSExtractor { static bool isDNSQuery(const uint8_t*, size_t); static std::optional<std::string> extractQuery(const uint8_t*, size_t); };
struct QUICSNIExtractor { static bool isQUICInitial(const uint8_t*, size_t); static std::optional<std::string> extract(const uint8_t*, size_t); };
}
