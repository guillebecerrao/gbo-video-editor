/**
 * Named publishing connections (EP-008, BL-132): a name, a provider and its key. They belong to the user, not to a
 * project: `$FRAMEBACK_HOME/publish.json` (0600), edited only by `frameback publish connect | disconnect` on this
 * computer; no HTTP route writes it or answers a key. A connection may also come from the environment:
 * `FRAMEBACK_PUBLISH_CONNECTION_<NAME>=<provider>:<key>` (`MY_BRAND` → `my-brand`), which wins over a saved one.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { CONNECTION_NAME } from "../../core/index.js";
import { framebackHome } from "../devices.js";
import { withFileLock, writePrivateJson } from "../home-file.js";

export const CONNECTIONS_FILE = "publish.json";
export const CONNECTION_ENV_PREFIX = "FRAMEBACK_PUBLISH_CONNECTION_";
export const MAX_CONNECTIONS = 50;
const PROVIDER_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
/** printable ASCII without spaces: it cannot break out of an HTTP header */
const KEY = /^[\x21-\x7e]{8,1024}$/;

export interface Connection {
  name: string;
  provider: string;
  source: "file" | "env";
  key: string;
}
type Saved = Omit<Connection, "source"> & { created: string };

const isSaved = (c: unknown): c is Saved => {
  const v = c as Saved | null;
  return typeof v === "object" && v !== null && CONNECTION_NAME.test(String(v.name)) && PROVIDER_ID.test(String(v.provider)) && typeof v.key === "string" && KEY.test(v.key);
};

export class ConnectionStore {
  readonly file: string;

  constructor(home: string = framebackHome(), private readonly env: NodeJS.ProcessEnv = process.env) {
    this.file = path.join(home, CONNECTIONS_FILE);
  }

  /** Throws when the file is damaged: it is never read as "no connections" nor overwritten. */
  private async saved(): Promise<Saved[]> {
    let text: string;
    try {
      text = await fs.readFile(this.file, "utf8");
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw new Error(`cannot read the publishing connections (${(e as NodeJS.ErrnoException).code ?? "error"})`);
    }
    let list: unknown;
    try {
      list = (JSON.parse(text) as { connections?: unknown } | null)?.connections;
    } catch {
      // never the parser's message: it quotes the file, and the file holds keys
    }
    if (!Array.isArray(list) || !list.every(isSaved)) throw new Error(`the publishing connections file is damaged; fix it or delete ${CONNECTIONS_FILE} in the Frameback folder and connect again`);
    return list;
  }

  private fromEnv(): Connection[] {
    const out: Connection[] = [];
    for (const [k, v] of Object.entries(this.env)) {
      if (!k.startsWith(CONNECTION_ENV_PREFIX) || !v) continue;
      const name = k.slice(CONNECTION_ENV_PREFIX.length).toLowerCase().replace(/_/g, "-");
      const at = v.indexOf(":");
      const c = { name, provider: v.slice(0, at).trim(), key: v.slice(at + 1).trim(), created: "" };
      if (at < 1 || !isSaved(c)) throw new Error(`${k} must be <provider>:<key>`);
      out.push({ name, provider: c.provider, key: c.key, source: "env" });
    }
    return out;
  }

  /** With keys: for the server's own calls only. */
  async all(): Promise<Connection[]> {
    const env = this.fromEnv();
    const file = (await this.saved()).filter((c) => !env.some((e) => e.name === c.name)).map((c): Connection => ({ name: c.name, provider: c.provider, key: c.key, source: "file" }));
    return [...env, ...file].sort((a, b) => a.name.localeCompare(b.name));
  }

  async get(name: string): Promise<Connection | null> {
    return (await this.all()).find((c) => c.name === name) ?? null;
  }

  /** `replace`: a new key for the same name and provider (rotation). */
  async add(c: { name: string; provider: string; key: string }, opts: { replace?: boolean } = {}): Promise<void> {
    if (!CONNECTION_NAME.test(c.name)) throw new Error("the connection name must be lower case letters, digits and '-', at most 40");
    if (!KEY.test(c.key)) throw new Error("that does not look like a key: 8 to 1024 characters, without spaces");
    await withFileLock(this.file, async () => {
      const list = await this.saved();
      const old = list.find((x) => x.name === c.name);
      if (old && !opts.replace) throw new Error(`there is already a connection '${c.name}'; use --replace to change its key, or another name`);
      if (old && old.provider !== c.provider) throw new Error(`'${c.name}' is a connection of another provider; disconnect it first or use another name`);
      if (!old && list.length >= MAX_CONNECTIONS) throw new Error(`there are already ${MAX_CONNECTIONS} connections`);
      const next: Saved = { name: c.name, provider: c.provider, key: c.key, created: new Date().toISOString() };
      await writePrivateJson(this.file, { version: 1, connections: [...list.filter((x) => x !== old), next] });
    });
  }

  async remove(name: string): Promise<boolean> {
    return withFileLock(this.file, async () => {
      const list = await this.saved();
      if (!list.some((c) => c.name === name)) return false;
      await writePrivateJson(this.file, { version: 1, connections: list.filter((c) => c.name !== name) });
      return true;
    });
  }
}
