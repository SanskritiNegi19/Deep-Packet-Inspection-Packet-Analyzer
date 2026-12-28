#pragma once
#include <cstdint>
#include <fstream>
#include <string>
#include <vector>
namespace PacketAnalyzer {
struct PcapGlobalHeader { uint32_t magic_number; uint16_t version_major, version_minor; int32_t thiszone; uint32_t sigfigs, snaplen, network; };
struct PcapPacketHeader { uint32_t ts_sec, ts_usec, incl_len, orig_len; };
struct RawPacket { PcapPacketHeader header; std::vector<uint8_t> data; };
class PcapReader {
public:
    ~PcapReader();
    bool open(const std::string& filename);
    void close();
    bool readNextPacket(RawPacket& packet);
    const PcapGlobalHeader& getGlobalHeader() const { return global_header_; }
private:
    uint16_t maybeSwap16(uint16_t v);
    uint32_t maybeSwap32(uint32_t v);
    std::ifstream file_;
    PcapGlobalHeader global_header_{};
    bool needs_byte_swap_ = false;
};
}
