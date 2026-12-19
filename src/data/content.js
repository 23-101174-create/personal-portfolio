const base = "https://fbuyielnoznvuxuqbdvc.supabase.co/rest/v1/";
const headers = { apikey: "sb_publishable_p08eNxyTkhgIjcbTCESryw_UbetmemW" };

const queries = {
  projects:
    "projects?select=*,categories(name),project_images(*),project_tools(tools(slug,display_order))&order=display_order",
  categories: "categories?select=*&order=display_order",
  services: "services?select=*,categories(name)&order=display_order",
  tools: "tools?select=*&order=display_order",
  skills: "skills?select=*&order=display_order",
  experiences: "experiences?select=*&order=display_order",
  education: "education?select=*&order=display_order",
  socials: "social_links?select=*&order=display_order",
  profile: "profile?select=*&limit=1",
};

const content = {};

const files = require.context("../assets/images", true, /^\.\/(projects|3d|details|tools)\/.*\.(png|jpe?g|webp|svg)$/);
const assets = Object.fromEntries(files.keys().map((path) => [path.split("/").pop(), files(path)]));

export const fileOf = (url) => assets[url?.split("/").pop()] || url;

export async function loadContent() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const rows = await Promise.all(
      Object.values(queries).map(async (query) => {
        const response = await fetch(base + query, { headers, signal: controller.signal });
        if (!response.ok) throw new Error(response.status);
        return response.json();
      }),
    );
    if (rows[0].length) Object.keys(queries).forEach((name, i) => (content[name] = rows[i]));
  } catch {
    return;
  } finally {
    clearTimeout(timer);
  }
}

export async function sendLetter(letter) {
  const response = await fetch(`${base}contact_messages`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({
      name: letter.name.trim(),
      email: letter.email.trim(),
      project_type: letter.type,
      subject: letter.subject.trim(),
      message: letter.message.trim(),
    }),
  });
  if (response.ok) return;
  const problem = await response.json().catch(() => ({}));
  throw new Error(problem.hint === "slow_down" ? "slow" : "failed");
}

export default content;
