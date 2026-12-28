#pragma once
#include <cstdint>
#include <functional>
#include <string>
namespace DPI {
struct FiveTuple {
    uint32_t src_ip=0, dst_ip=0; uint16_t src_port=0, dst_port=0; uint8_t protocol=0;
    bool operator==(const FiveTuple& o) const { return src_ip==o.src_ip && dst_ip==o.dst_ip && src_port==o.src_port && dst_port==o.dst_port && protocol==o.protocol; }
    FiveTuple reverse() const { return {dst_ip,src_ip,dst_port,src_port,protocol}; }
    std::string toString() const;
};
struct FiveTupleHash {
    size_t operator()(const FiveTuple& t) const {
        size_t h=0;
        for (uint64_t v : {uint64_t(t.src_ip),uint64_t(t.dst_ip),uint64_t(t.src_port),uint64_t(t.dst_port),uint64_t(t.protocol)})
            h ^= std::hash<uint64_t>{}(v)+0x9e3779b9+(h<<6)+(h>>2);
        return h;
    }
};
enum class AppType { UNKNOWN, HTTP, HTTPS, DNS, TLS, QUIC, GOOGLE, FACEBOOK, YOUTUBE, TWITTER, INSTAGRAM, NETFLIX, AMAZON, MICROSOFT, APPLE, WHATSAPP, TELEGRAM, TIKTOK, SPOTIFY, ZOOM, DISCORD, GITHUB, CLOUDFLARE, APP_COUNT };
std::string appTypeToString(AppType t);
AppType sniToAppType(const std::string& sni);
}
