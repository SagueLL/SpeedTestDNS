# SpeedTestDNS

**Python network diagnostics, DNS benchmarking, and XML-to-HTML reporting for Windows.**

SpeedTestDNS is a personal academic project developed by [Lluís Sagué](https://github.com/SagueLL) during the Cross-Platform Application Development (DAM) programme at UOC. It combines a menu-driven Python application with a browser-based report viewer.

The project covers a complete workflow: inspect local network settings, measure DNS resolution times, optionally apply a better-performing DNS server, and export measurements as structured XML and readable HTML.

## Features

| Area | Functionality |
| --- | --- |
| Connectivity | Read IPv4 addresses from a text file and check them with `ping` |
| Network inventory | Display adapter information and export MAC addresses to CSV |
| Adapter configuration | Inspect an adapter's IPv4 address, subnet mask, gateway, and DNS servers |
| DNS benchmarking | Compare configured DNS servers with candidates loaded from a file |
| DNS configuration | Save previous settings, apply the selected IPv4 DNS server, and verify the result |
| XML reporting | Export settings, DNS timings, and traceroute hops with author and timestamp metadata |
| Web reporting | Transform XML with XSLT, display the report, and download the generated HTML |

## Requirements

- **Windows with Spanish command output.** Adapter parsing expects Spanish `ipconfig /all` labels and interface prefixes.
- **Python 3.12 or newer.** Some f-strings use syntax introduced in Python 3.12.
- **dnspython**, the Python application's external dependency.
- A browser for the HTML report viewer and network access for live measurements.
- Administrator permissions when changing DNS settings with `netsh`.

The CLI uses `ping`, `getmac`, `ipconfig`, `tracert`, and `netsh`; it is not currently portable to Linux or macOS. Application menus and report labels are in Spanish.

## Quick start

Run in PowerShell:

```powershell
git clone https://github.com/SagueLL/SpeedTestDNS.git
cd SpeedTestDNS
py -3 --version
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install dnspython
.\.venv\Scripts\python.exe main.py
```

Check that the Python version shown is at least 3.12. These commands use the virtual environment directly; activation is optional. Run from the repository root so default input filenames resolve correctly.

The repository currently has no dependency lockfile; the installation command above installs dnspython without a pinned version.

## Using the application

| Option | Menu label | Action |
| --- | --- | --- |
| `1` | Comprobación de IP | Open the connectivity submenu and select a text file of IPv4 addresses |
| `2` | Información de MAC | Display MAC addresses and save a CSV report |
| `3` | Configuración de Red | Select an adapter and export its IPv4 configuration |
| `4` | Leer IPs DNS | Load and display DNS candidates from a text file |
| `5` | Configuración de Red Completa | Display and export `ipconfig /all` output |
| `6` | Modificar DNS | Benchmark DNS servers and apply the winner when selection rules allow it |
| `7` | Fichero XML de Red | Collect adapter measurements and generate XML |
| `0` | Salir | Exit |

Input files contain one IPv4 address per non-empty line. Defaults are [`web_2026_1.txt`](web_2026_1.txt) for connectivity and [`DNSips_2026_1.txt`](DNSips_2026_1.txt) for DNS candidates.

### How DNS selection works

1. Combine the adapter's current IPv4 DNS servers with file candidates, removing duplicates.
2. Make five DNS `A` queries per server for `www.google.com`, with a two-second timeout per query and the local resolver cache disabled.
3. Keep only servers with five successful measurements, discard the slowest result, and average the other four.
4. Choose the lowest average. Exact ties are compared using traceroute hop counts; an unresolved route comparison cancels the change.
5. Change settings only when every current DNS server was measured successfully and the winner is a file candidate that is not already configured.
6. Save the previous configuration, set the selected server, and re-read adapter settings to verify the change.

**Option 6 can change DNS settings without a separate confirmation prompt.** It sets a single static IPv4 DNS server. Previous settings are recorded in `dns_anteriores_<timestamp>.txt`; restoration is manual, not an automatic rollback feature.

The benchmark measures lookup latency for one domain under current conditions. It does not measure internet bandwidth, and upstream DNS caches can still affect results.

## Generate and view a report

### 1. Export XML

In option **7**:

1. Choose **1. Obtener datos de un adaptador** and select an adapter with an IPv4 DNS server.
2. Choose **2. Generar XML**.
3. Enter the author name and semester.

A timestamped report is saved in [`informes_red_xml/`](informes_red_xml/). It includes adapter settings, the primary IPv4 DNS server, average lookup time, route status, and recorded hops. Missing measurements are represented explicitly in the XML.

### 2. Open the viewer through HTTP

From the repository root:

```powershell
.\.venv\Scripts\python.exe -m http.server 8000 --bind 127.0.0.1
```

Open [the report viewer](http://127.0.0.1:8000/funciones/P5/index.html) and click **Mostrar informe**. Stop the server with `Ctrl+C` when finished. VS Code Live Server is another way to serve the repository.

The viewer fetches XML and XSLT, so use HTTP rather than opening `index.html` directly with `file://`. It loads the bundled XSLT polyfill before the application script.

### 3. Select a newly generated report

The viewer initially points to the included example. To display another report, update `rutaXML` in [`funciones/P5/script.js`](funciones/P5/script.js):

```javascript
const rutaXML = "../../informes_red_xml/YOUR_REPORT_FILENAME.xml";
```

Use the actual generated filename, then reload the page. Report selection is configured in the script rather than through a file picker.

### 4. Save the HTML

Click **Guardar HTML** after loading the report. Save the downloaded `resultado.html` in `funciones/P5/`, beside `estilos.css`, to retain styling. If you move the HTML, copy the stylesheet with it or update the stylesheet link.

## Project structure

| Path | Purpose |
| --- | --- |
| [`main.py`](main.py) | CLI entry point and main menu |
| [`funciones/P2/`](funciones/P2/) | Connectivity checks, MAC export, and adapter parsing |
| [`funciones/P3/`](funciones/P3/) | DNS input files, full network reports, benchmarking, and configuration |
| [`funciones/P4/`](funciones/P4/) | Measurement collection and XML generation |
| [`funciones/P5/`](funciones/P5/) | HTML/CSS/JavaScript viewer, XSLT stylesheet, and bundled polyfill |
| [`informes_red_xml/`](informes_red_xml/) | Generated reports and an included example |

## Generated files

| File | Behaviour |
| --- | --- |
| `informacion_localSague.csv` | MAC inventory with creation time; overwritten on each export |
| `adaptadorSague.txt` | Selected adapter configuration; overwritten on each export |
| `configuracionlocal_Sague.txt` | Full network configuration; overwritten on each export |
| `dns_anteriores_<timestamp>.txt` | Previous DNS settings saved before a change |
| `informes_red_xml/informe_red_<timestamp>.xml` | A new XML file for each export |
| `resultado.html` | Browser download of the transformed report |

Reports can contain machine names, local addresses, and MAC addresses. Review their contents before sharing them publicly.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `ModuleNotFoundError: No module named 'dns'` | Install `dnspython` using the interpreter that runs `main.py` |
| Syntax error in an f-string | Use Python 3.12 or newer |
| No adapters found | Check for the Spanish `ipconfig /all` labels expected by the parser |
| DNS change fails | Use an administrator terminal and check the reported `netsh` error |
| Missing DNS measurements or hops | DNS or traceroute traffic may be blocked or time out |
| Viewer fails to load | Serve over HTTP and verify `rutaXML` and the polyfill file |
| Downloaded HTML has no styling | Keep `resultado.html` beside `estilos.css` |

## Development context

The `P2`-`P5` folders reflect successive academic deliverables: network inspection, DNS automation, XML generation, and web presentation. The project demonstrates Python modularisation, interaction with operating-system commands, structured data export, and browser-side transformation.

There is currently no automated test suite. A basic syntax check is:

```powershell
.\.venv\Scripts\python.exe -m compileall -q main.py funciones
```

The bundled XSLT polyfill's third-party licence is preserved in [`funciones/P5/derechos_autor/`](funciones/P5/derechos_autor/).
