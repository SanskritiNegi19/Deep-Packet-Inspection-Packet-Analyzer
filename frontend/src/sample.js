// Builds the same five-connection capture as make_sample.py, in the browser.
const be = (n, len) => Array.from({ length: len }, (_, i) => Math.floor(n / 256 ** (len - 1 - i)) % 256);
const le = (n, len) => be(n, len).reverse();

function clientHello(host) {
  const name = [...new TextEncoder().encode(host)];
  const sni = [...be(name.length + 3, 2), 0, ...be(name.length, 2), ...name];
  const ext = [0, 0, ...be(sni.length, 2), ...sni];
  const body = [3, 3, ...Array(32).fill(0), 0, 0, 2, 0x13, 1, 1, 0, ...be(ext.length, 2), ...ext];
  const hs = [1, ...be(body.length, 3), ...body];
  return [0x16, 3, 1, ...be(hs.length, 2), ...hs];
}

export function sampleCapture() {
  const out = [...le(0xa1b2c3d4, 4), ...le(2, 2), ...le(4, 2), ...le(0, 8), ...le(65535, 4), ...le(1, 4)];
  ["www.youtube.com", "www.netflix.com", "www.microsoft.com", "github.com", "www.facebook.com"].forEach((host, i) => {
    const data = clientHello(host);
    const tcp = [...be(50000 + i, 2), ...be(443, 2), ...be(1, 4), ...be(1, 4), 0x50, 0x18, 255, 255, 0, 0, 0, 0];
    const ip = [0x45, 0, ...be(40 + data.length, 2), ...be(i, 2), 0, 0, 64, 6, 0, 0, 192, 168, 1, 10, 1, 1, 1, i + 1];
    const pkt = [...Array(12).fill(0), 8, 0, ...ip, ...tcp, ...data];
    out.push(...le(i, 4), ...le(0, 4), ...le(pkt.length, 4), ...le(pkt.length, 4), ...pkt);
  });
  return new File([new Uint8Array(out)], "sample.pcap");
}
