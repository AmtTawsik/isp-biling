import { RouterOSClient } from "routeros-client";

export class MikroTikConnector {
  private client: RouterOSClient;

  constructor() {
    this.client = new RouterOSClient({
      host: process.env.MIKROTIK_HOST || "192.168.88.1",
      user: process.env.MIKROTIK_USER || "admin",
      password: process.env.MIKROTIK_PASS || "",
      port: Number(process.env.MIKROTIK_PORT) || 8728,
    });
  }

  /**
   * Disables the user's PPPoE secret in the router, terminating connection.
   */
  async suspendCustomer(pppoeUser: string) {
    try {
      if (!process.env.MIKROTIK_HOST) return; // Prevent connecting if no env
      
      console.log(`[MikroTik] Suspending ${pppoeUser}...`);
      const conn = await this.client.connect();
      
      // 1. Disable the secret profile
      const menu = conn.menu("/ppp/secret");
      const list = await menu.where("name", pppoeUser).get();
      if (list.length > 0) {
        await menu.update({ ".id": list[0][".id"], disabled: "yes" });
      }

      // 2. Kick active session
      const activeMenu = conn.menu("/ppp/active");
      const activeList = await activeMenu.where("name", pppoeUser).get();
      if (activeList.length > 0) {
        await activeMenu.remove(activeList[0][".id"]);
      }
      await this.client.close();
      return true;
    } catch (e: any) {
      console.error("[MikroTik Error]", e.message);
      return false;
    }
  }

  /**
   * Re-enables the user's PPPoE secret so they can connect again.
   */
  async reactivateCustomer(pppoeUser: string) {
    try {
      if (!process.env.MIKROTIK_HOST) return; 

      console.log(`[MikroTik] Re-activating ${pppoeUser}...`);
      const conn = await this.client.connect();
      
      const menu = conn.menu("/ppp/secret");
      const list = await menu.where("name", pppoeUser).get();
      if (list.length > 0) {
        await menu.update({ ".id": list[0][".id"], disabled: "no" });
      }
      await this.client.close();
      return true;
    } catch (e: any) {
      console.error("[MikroTik Error]", e.message);
      return false;
    }
  }

  /**
   * Creates a new PPPoE secret on the router.
   */
  async createSecret(name: string, password: string, profile: string) {
    try {
      if (!process.env.MIKROTIK_HOST) return true; 

      console.log(`[MikroTik] Creating secret: ${name} (Profile: ${profile})...`);
      const conn = await this.client.connect();
      const menu = conn.menu("/ppp/secret");
      
      await menu.add({ 
        name, 
        password, 
        profile, 
        service: "pppoe",
        comment: "ISP-Billing System Managed"
      });

      await this.client.close();
      return true;
    } catch (e: any) {
      console.error("[MikroTik Create Error]", e.message);
      return false;
    }
  }

  /**
   * Updates an existing secret (e.g., password or speed profile).
   */
  async updateSecret(name: string, data: { password?: string, profile?: string }) {
    try {
      if (!process.env.MIKROTIK_HOST) return true;

      console.log(`[MikroTik] Updating secret: ${name}...`);
      const conn = await this.client.connect();
      const menu = conn.menu("/ppp/secret");
      
      const list = await menu.where("name", name).get();
      if (list.length > 0) {
        await menu.update({ 
          ".id": list[0][".id"], 
          ...(data.password && { password: data.password }),
          ...(data.profile && { profile: data.profile })
        });
      }

      await this.client.close();
      return true;
    } catch (e: any) {
      console.error("[MikroTik Update Error]", e.message);
      return false;
    }
  }

  /**
   * Deletes a secret from the router.
   */
  async deleteSecret(name: string) {
    try {
      if (!process.env.MIKROTIK_HOST) return true;

      console.log(`[MikroTik] Deleting secret: ${name}...`);
      const conn = await this.client.connect();
      const menu = conn.menu("/ppp/secret");
      
      const list = await menu.where("name", name).get();
      if (list.length > 0) {
        await menu.remove(list[0][".id"]);
      }

      await this.client.close();
      return true;
    } catch (e: any) {
      console.error("[MikroTik Delete Error]", e.message);
      return false;
    }
  }

  /**
   * Disconnects an active session immediately.
   */
  async kickSession(name: string) {
    try {
      if (!process.env.MIKROTIK_HOST) return true;

      const conn = await this.client.connect();
      const activeMenu = conn.menu("/ppp/active");
      const activeList = await activeMenu.where("name", name).get();
      
      if (activeList.length > 0) {
        await activeMenu.remove(activeList[0][".id"]);
      }
      
      await this.client.close();
      return true;
    } catch (e: any) {
      console.error("[MikroTik Kick Error]", e.message);
      return false;
    }
  }

  /**
   * Fetches real-time session information (uptime, bytes-in, bytes-out).
   */
  async getActiveSession(name: string) {
    try {
      if (!process.env.MIKROTIK_HOST) return null;

      const conn = await this.client.connect();
      const activeMenu = conn.menu("/ppp/active");
      const activeList = await activeMenu.where("name", name).get();
      
      await this.client.close();
      
      if (activeList.length > 0) {
        return {
          uptime: activeList[0]["uptime"],
          bytesIn: Number(activeList[0]["bytes-in"]),
          bytesOut: Number(activeList[0]["bytes-out"]),
          callerId: activeList[0]["caller-id"],
          address: activeList[0]["address"],
          isOnline: true
        };
      }
      
      return { isOnline: false };
    } catch (e: any) {
      console.error("[MikroTik Stats Error]", e.message);
      return null;
    }
  }
}

export const mikrotik = new MikroTikConnector();
