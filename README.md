
# Deep Packet Inspection | Packet Analyzer

A multithreaded deep packet inspection tool that reads `.pcap` captures, identifies applications from TLS SNI and HTTP Host headers, applies blocking rules and exports the filtered traffic. It has a C++17 engine, a FastAPI backend and a React dashboard.

## Features
- Parses Ethernet, IPv4, TCP and UDP headers without external packet libraries
- Identifies apps such as YouTube, Netflix and GitHub without decrypting traffic
- Blocks by application, source IP or domain substring
- Load balancer and fast path threads with per-flow state
- Dashboard with drag and drop upload, one-click sample capture, traffic breakdown, domain search and filtered `.pcap` download

## Architecture

```mermaid
flowchart LR
    UI[React Dashboard] --> API[FastAPI Backend]
    API --> R[C++ Packet Reader]
    R --> LB[Load Balancer Threads]
    LB --> FP[Fast Path Threads]
    FP --> W[Filtered PCAP Writer]
    FP --> J[JSON Report]
    J --> API
```

Packets belonging to the same flow are assigned to the same fast-path thread using flow hashing.


## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Core engine | C++17 | Packet parsing, classification and blocking |
| Concurrency | `std::thread`, mutex, condition variables | Multithreaded packet processing |
| Backend | Python, FastAPI, Uvicorn | REST API, file upload and download |
| Integration | Python `subprocess`, JSON | Runs the engine and reads its report |
| Frontend | React 18, Vite | Web dashboard |
| Styling | Tailwind CSS 4 | Responsive layout and dark mode |
| Testing | pytest | Tests for blocking rules |
| CI | GitHub Actions | Builds and tests on each push |
| Deployment | Docker | Runs the app in one container |

### Networking concepts
- PCAP file format
- Ethernet, IPv4, TCP and UDP header parsing
- TLS Server Name Indication (SNI)
- HTTP Host header inspection
- Five-tuple connection tracking

## Getting started
You need g++ (C++17), Python 3.9+ and Node.js 18+. Run the commands from the project root.

**1. Build the engine**
```bash
g++ -std=c++17 -O2 -pthread -Iengine/include engine/*.cpp -o engine/dpi_engine
```
Windows (MinGW-w64, PowerShell):
```powershell
g++ -std=c++17 -O2 -static -pthread -Iengine/include engine/dpi_mt.cpp engine/pcap_reader.cpp engine/packet_parser.cpp engine/sni_extractor.cpp engine/types.cpp -o engine/dpi_engine.exe
```

**2. Start the backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**3. Start the frontend** (second terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Command line
```bash
./engine/dpi_engine in.pcap out.pcap --block-app YouTube --block-ip 192.168.1.50 --block-domain tiktok
```
Options: `--lbs`, `--fps` (threads per load balancer), `--json <report file>`.


## Project Structure

Deep-Packet-Analyzer/
├── .github/
│   └── workflows/
│       └── build.yml
├── backend/
├── engine/
│   ├── include/
│   └── source files
├── frontend/
├── output/
├── test_dpi.pcap
├── .gitignore
├── LICENSE
└── README.md

## Continuous Integration (CI)

This project uses GitHub Actions to automatically validate the application whenever code is pushed or a pull request is created.

### Automated Checks

- **C++ Engine:** Compiles the packet inspection engine using C++17.
- **Packet Analysis:** Executes the engine against the test PCAP capture file.
- **Frontend:** Installs Node.js dependencies and builds the React application.

The workflow contains two independent jobs: `engine` and `frontend`.

## Limitations
- Offline `.pcap` only: no live capture, pcapng or IPv6
- No TCP reassembly, so a ClientHello split across packets is not identified
- QUIC (HTTP/3) traffic is not classified
- Each direction is a separate flow, and packets sent before the domain is seen pass through
- Output packet order may differ from the input
- For local use only: no authentication, and filtered files stay in the temp folder

## Author
**Sanskriti Negi**, 3rd year B.Tech, Computer Science and Engineering

## License
[MIT](LICENSE)


