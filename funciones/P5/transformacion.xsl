<?xml version="1.0" encoding="UTF-8"?>

<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

    <xsl:output method="html" encoding="UTF-8" indent="yes"/>

    <xsl:template match="/informe_red">
        <html lang="es">
            <head>
                <meta charset="UTF-8"/>
                <!-- Adapta la página para dispositivos móviles -->
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>Informe de configuración de red</title>
                <link rel="stylesheet" href="C:\Users\User\Desktop\SpeedTestDNS\funciones\P5\estilos.css"/>
            </head>

            <body>
                <main>
                    <h1>Informe de configuración de red</h1>
                    <p>Configuración registrada en el archivo XML.</p>

                    <section>
                        <h2>Información del informe</h2>

                        <p>
                            <strong>Autor: </strong>
                            <xsl:value-of select="generado/autor/nombre"/>
                        </p>

                        <p>
                            <strong>Semestre: </strong>
                            <xsl:value-of select="generado/autor/semestre"/>
                        </p>

                        <p>
                            <strong>Fecha de generación: </strong>
                            <xsl:value-of select="generado/autor/fecha"/>
                        </p>
                    </section>

                    <section>
                        <h2>Configuración del adaptador</h2>

                        <table>
                            <caption>Datos del adaptador y del DNS</caption>

                            <thead>
                                <tr>
                                    <th scope="col">Parámetro</th>
                                    <th scope="col">Valor</th>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>
                                    <th scope="row">Adaptador</th>
                                    <td>
                                        <xsl:value-of select="adaptador/nombre"/>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">Dirección IP</th>
                                    <td>
                                        <xsl:value-of select="adaptador/ip"/>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">Máscara de subred</th>
                                    <td>
                                        <xsl:value-of select="adaptador/mascara"/>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">Puerta de enlace</th>
                                    <td>
                                        <xsl:value-of select="adaptador/puerta_enlace"/>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">DNS primario</th>
                                    <td>
                                        <xsl:value-of select="adaptador/dns/primario"/>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">Tiempo medio de consulta DNS</th>
                                    <td>
                                        <xsl:value-of select="adaptador/dns/tiempo_medio_ms"/>
                                        <xsl:text> ms</xsl:text>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">Estado de la ruta</th>
                                    <td>
                                        <xsl:value-of select="adaptador/dns/ruta/estado"/>
                                    </td>
                                </tr>

                                <tr>
                                    <th scope="row">Número de saltos</th>
                                    <td>
                                        <xsl:value-of select="adaptador/dns/ruta/numero_saltos"/>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </section>

                    <section>
                        <h2>Detalle de la ruta al DNS</h2>

                        <table>
                            <caption>Saltos registrados</caption>

                            <thead>
                                <tr>
                                    <th scope="col">Salto</th>
                                    <th scope="col">Dirección IP</th>
                                </tr>
                            </thead>

                            <tbody>
                                <xsl:for-each select="adaptador/dns/ruta/saltos/salto">
                                    <tr>
                                        <td>
                                            <xsl:value-of select="numero"/>
                                        </td>
                                        <td>
                                            <xsl:value-of select="ip"/>
                                        </td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                    </section>
                </main>
            </body>
        </html>
    </xsl:template>

</xsl:stylesheet>