import {chapters} from "@/journal";
export default function sitemap() {
  const base = "https://www.laxmanbhandari.com";

  return [
    { url: base, lastModified: new Date() },
    ...chapters.map(a=>({url:base+a.path})),
    // { url: `${base}/about`, lastModified: new Date() },
    // { url: `${base}/projects`, lastModified: new Date() },
  ];
}
