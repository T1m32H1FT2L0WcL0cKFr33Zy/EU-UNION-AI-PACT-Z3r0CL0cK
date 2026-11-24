/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import crypto from "crypto";
import axios from "axios";

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Instanziierung des MCP-Servers
const server = new Server(
  {
    name: "ip-office-mcp-bridge",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Definition der verfügbaren Tools für den KI-Agenten
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_prior_art",
        description: "Sucht nach bestehenden Patenten über die EPO OPS API",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Suchbegriff oder CQL-Query" },
          },
          required: ["query"],
        },
      },
      {
        name: "submit_patent_draft",
        description: "Reicht eine Patentanmeldung bei EPO/EUIPO ein",
        inputSchema: {
          type: "object",
          properties: {
            targetOffice: { type: "string", enum: ["EPO", "EUIPO", "USPTO", "WIPO"] },
            title: { type: "string" },
            author: { type: "string" },
            patentRef: { type: "string" },
            descriptionMarkdown: { type: "string" },
          },
          required: ["targetOffice", "title", "author", "descriptionMarkdown"],
        },
      },
    ],
  };
});

// Handling der Tool-Aufrufe
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "search_prior_art") {
    const query = String(args?.query);
    
    // Beispiel: Aufruf der EPO Open Patent Services API
    try {
      const response = await axios.get(
        `https://ops.epo.org/3.2/rest-services/published-data/search?q=${encodeURIComponent(query)}`,
        { headers: { Accept: "application/json" } }
      );
      
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response.data, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [{ type: "text", text: `EPO OPS Fehler: ${error.message}` }],
        isError: true,
      };
    }
  }

  if (name === "submit_patent_draft") {
    const { targetOffice, title, author, patentRef, descriptionMarkdown } = (args ?? {}) as Record<
      string,
      unknown
    >;
    const allowedOffices = new Set(["EPO", "EUIPO", "USPTO", "WIPO"]);
    const office = String(targetOffice ?? "");
    if (!allowedOffices.has(office) || !title || !author || !descriptionMarkdown) {
      return {
        content: [{ type: "text", text: "Ungültige Patentanmelde-Parameter." }],
        isError: true,
      };
    }

    // Erstellung des XML-escaped WIPO ST.96 / EPO XML Payloads (DRY-RUN / PREPARE ONLY)
    const xmlPayload = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<ip-application office="${escapeXml(office)}">`,
      "  <meta>",
      `    <creator>${escapeXml(author)}</creator>`,
      `    <reference>${escapeXml(patentRef || "PENDING")}</reference>`,
      `    <timestamp>${new Date().toISOString()}</timestamp>`,
      "  </meta>",
      `  <title>${escapeXml(title)}</title>`,
      `  <body>${escapeXml(descriptionMarkdown)}</body>`,
      "</ip-application>",
    ].join("\n");
    const payloadSha256 = crypto.createHash("sha256").update(xmlPayload, "utf8").digest("hex");

    // Keine direkte Einreichung ohne konfigurierte eIDAS/QES-Signatur & Amts-API-Credentials
    return {
      content: [
        {
          type: "text",
          text:
            `STATUS: DRY_RUN_PREPARED (keine Live-Übermittlung an ${office})\n` +
            `Autor: ${String(author)}\n` +
            `Referenz: ${String(patentRef || "PENDING")}\n` +
            `Payload SHA-256: ${payloadSha256}\n` +
            `Hinweis: Für eine rechtsverbindliche Einreichung sind eIDAS/QES-Signatur und konfigurierter Amts-API-Endpoint erforderlich.`,
        },
      ],
    };
  }

  throw new Error(`Unbekanntes Tool: ${name}`);
});

// Server-Start über Stdio-Transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);

