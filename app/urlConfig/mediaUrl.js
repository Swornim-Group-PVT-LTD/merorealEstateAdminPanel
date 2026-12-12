import SERVER_URL from "./serverUrl";

const mediaFolders = new Map([
  ["agentprofileimages", "AgentProfileImages"],
  ["caruoselimages", "CaruoselImages"],
  ["categorythumbnailimages", "CategoryThumbnailImages"],
  ["subcategorythumbnailimages", "SubCategoryThumbnailImages"],
  ["productimages", "ProductImages"],
  ["productthumbnail", "ProductThumbnail"],
  ["profileimages", "ProfileImages"],
  ["applicationformfiles", "ApplicationFormFiles"],
]);

export default function mediaUrl(path) {
  const source = path?.trim().replace(/^~/, "").replace(/\\/g, "/");
  if (!source) return null;

  try {
    const base = new URL(SERVER_URL);
    const url = new URL(source, base);
    if (url.origin !== base.origin) return null;
    url.pathname = url.pathname.replace(/^\/([^/]+)(?=\/)/, (prefix, folder) => {
      const canonical = mediaFolders.get(folder.toLowerCase());
      return canonical ? `/${canonical}` : prefix;
    });
    return url.href;
  } catch {
    return null;
  }
}
