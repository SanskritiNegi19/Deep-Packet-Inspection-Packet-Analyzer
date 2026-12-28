#pragma once
#include <cstdint>
#include <cstring>
namespace PortableNet {
inline uint16_t netToHost16(uint16_t v){ uint8_t b[2]; std::memcpy(b,&v,2); return uint16_t((b[0]<<8)|b[1]); }
inline uint32_t netToHost32(uint32_t v){ uint8_t b[4]; std::memcpy(b,&v,4); return (uint32_t(b[0])<<24)|(b[1]<<16)|(b[2]<<8)|b[3]; }
}
