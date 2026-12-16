import dynamic from "next/dynamic";
import {
  getAllPublishedBlogs,
  getBlogByLinkServer,
  buildBlogMetadata,
} from "../../services/blogApi.server";

const PlantillaClient1 = dynamic(() => import("../../plantilla1/PlantillaClient"));
const PlantillaClient2 = dynamic(() => import("../../plantilla2/PlantillaClient"));
const PlantillaClient3 = dynamic(() => import("../../plantilla3/PlantillaClient"));

const TEMPLATES = {
  plantilla1: { id: 1, Client: PlantillaClient1 },
  plantilla2: { id: 2, Client: PlantillaClient2 },
  plantilla3: { id: 3, Client: PlantillaClient3 },
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const blogs = await getAllPublishedBlogs();
  return blogs
    .filter((b) => TEMPLATES[b.template])
    .map((b) => ({ template: b.template, link: b.link }));
}

export async function generateMetadata({ params }) {
  const { template, link } = await params;
  const templateInfo = TEMPLATES[template];
  if (!templateInfo) return {};
  const blog = await getBlogByLinkServer(link);
  return buildBlogMetadata({ link, templateId: templateInfo.id, blog });
}

export default async function Page({ params }) {
  const { template, link } = await params;
  const templateInfo = TEMPLATES[template];
  if (!templateInfo) return null;
  const { Client } = templateInfo;
  return <Client link={link} />;
}
