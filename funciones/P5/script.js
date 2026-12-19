// Localizar los elementos de la página.
const boton = document.getElementById("cargar-informe");
const mensaje = document.getElementById("mensaje");
const resultado = document.getElementById("resultado");
const botonGuardar = document.getElementById("guardar-html");

// Almacenará el HTML generado
let htmlParaGuardar = "";

// Rutas relativas a index.html, situado en funciones/P5.
const rutaXML =
    "../../informes_red_xml/informe_red_20261207_193444_518205.xml";

const rutaXSL = "transformacion.xsl";

// Descargar un archivo y convertirlo en un documento XML.
async function cargarDocumento(ruta) {
    const respuesta = await fetch(ruta, { cache: "no-store" });

    if (!respuesta.ok) {
        throw new Error(
            `No se pudo leer ${ruta}. Código HTTP: ${respuesta.status}`
        );
    }

    const texto = await respuesta.text();

    const documento = new DOMParser().parseFromString(
        texto,
        "application/xml"
    );

    if (documento.querySelector("parsererror")) {
        throw new Error(`El archivo ${ruta} contiene errores de sintaxis XML.`);
    }

    return documento;
}

// Cargar los archivos, transformar y mostrar el informe.
async function mostrarInforme() {
    botonGuardar.disabled = true;
    htmlParaGuardar = ""; // Limpiar el contenido previo

    boton.disabled = true;
    mensaje.className = "";
    mensaje.textContent = "Cargando y transformando el informe...";
    resultado.replaceChildren();

    try {
        if (typeof window.xsltPolyfillReady !== "function") {
            throw new Error("No se ha cargado la biblioteca xslt-polyfill.");
        }

        // Esperar a que el motor de transformación esté preparado.
        await window.xsltPolyfillReady();

        const xml = await cargarDocumento(rutaXML);
        const xsl = await cargarDocumento(rutaXSL);

        if (xml.documentElement.tagName !== "informe_red") {
            throw new Error("El XML no tiene la raíz informe_red esperada.");
        }

        // Aplicar las reglas de la hoja XSLT.
        const procesador = new XSLTProcessor();
        procesador.importStylesheet(xsl);

        const htmlGenerado = procesador.transformToDocument(xml);
        const informe = htmlGenerado?.querySelector("main");

        if (!informe) {
            throw new Error("La transformación no ha generado el informe esperado.");
        }

        // Incorporar el contenido del informe a nuestra página.
        const contenido = document.importNode(informe, true);
        resultado.replaceChildren(contenido);

        // Se guarda el el archivo descargado junto a estilos.css
        const enlaceCSS = htmlGenerado.querySelector("link[rel='stylesheet']");

        enlaceCSS.setAttribute("href", "estilos.css");

        // Convertir el documento generado en texto HTML
        htmlParaGuardar = "<!DOCTYPE html>\n" + htmlGenerado.documentElement.outerHTML;

        botonGuardar.disabled = false;

        mensaje.textContent = "Informe cargado correctamente.";
    } catch (error) {
        mensaje.className = "error";
        mensaje.textContent = `Error: ${error.message}`;
        console.error(error);
    } finally {
        boton.disabled = false;
    }
}

// Ejecutar la función cuando se pulse el botón de cargar informe.
boton.addEventListener("click", mostrarInforme);

// Ejecutar la función cuando se pulse el botón de guardar HTML.
botonGuardar.addEventListener("click", () => {
    if (!htmlParaGuardar) {
        return;
    }

    // Crear un archivo en memoria con el contenido HTML.
    const archivo = new Blob( // Representa el contenido que queremos guardar como archivo
        [htmlParaGuardar],
        { type: "text/html;charset=utf-8" }
    );

    // Crear una dirección temporal para descargarlo.
    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "resultado.html"; // Nombre del archivo que se descargará

    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    // Liberar la dirección temporal después de iniciar la descarga.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});