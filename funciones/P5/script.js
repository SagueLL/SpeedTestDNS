// Localizar los elementos de la página.
const boton = document.getElementById("cargar-informe");
const mensaje = document.getElementById("mensaje");
const resultado = document.getElementById("resultado");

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

        mensaje.textContent = "Informe cargado correctamente.";
    } catch (error) {
        mensaje.className = "error";
        mensaje.textContent = `Error: ${error.message}`;
        console.error(error);
    } finally {
        boton.disabled = false;
    }
}

// Ejecutar la función cuando se pulse el botón.
boton.addEventListener("click", mostrarInforme);