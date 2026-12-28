#pragma once
#include "pcap_reader.h"
namespace PacketAnalyzer {
namespace EtherType { constexpr uint16_t IPv4=0x0800, IPv6=0x86DD, ARP=0x0806; }
namespace Protocol { constexpr uint8_t ICMP=1, TCP=6, UDP=17; }
namespace TCPFlags { constexpr uint8_t FIN=1, SYN=2, RST=4, PSH=8, ACK=16, URG=32; }
struct ParsedPacket {
    uint32_t timestamp_sec=0, timestamp_usec=0, seq_number=0, ack_number=0;
    std::string src_mac, dest_mac, src_ip, dest_ip;
    uint16_t ether_type=0, src_port=0, dest_port=0;
    bool has_ip=false, has_tcp=false, has_udp=false;
    uint8_t ip_version=0, protocol=0, ttl=0, tcp_flags=0;
    size_t payload_length=0; const uint8_t* payload_data=nullptr;
};
class PacketParser {
public:
    static bool parse(const RawPacket& raw, ParsedPacket& parsed);
    static std::string macToString(const uint8_t* mac);
    static std::string ipToString(uint32_t ip);
    static std::string protocolToString(uint8_t p);
    static std::string tcpFlagsToString(uint8_t f);
private:
    static bool parseEthernet(const uint8_t*, size_t, ParsedPacket&, size_t&);
    static bool parseIPv4(const uint8_t*, size_t, ParsedPacket&, size_t&);
    static bool parseTCP(const uint8_t*, size_t, ParsedPacket&, size_t&);
    static bool parseUDP(const uint8_t*, size_t, ParsedPacket&, size_t&);
};
}
