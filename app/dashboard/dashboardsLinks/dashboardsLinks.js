import {
  ChartColumn,
  Component,
  FileText,
  Home,
  Logs,
  Mail,
  User,
  PhoneCall,
  Megaphone,
  Shield,
  KeyIcon,
  MessageSquareQuote,
} from "lucide-react";
import { dashboardLinkItems } from "./dashboardLinkItems";

const iconsByHref = {
  "/dashboard/main": Home,
  "/dashboard/empleados": User,
  "/dashboard/contactanos": Mail,
  "/dashboard/modales": Component,
  "/dashboard/roles": Shield,
  "/dashboard/permisos": KeyIcon,
  "/dashboard/reclamaciones": FileText,
  "/dashboard/blogs": Logs,
  "/dashboard/testimonios": MessageSquareQuote,
  "/dashboard/metricas": ChartColumn,
  "/dashboard/whatsapp": PhoneCall,
  "/dashboard/campanias": Megaphone,
};

export const dashboardLinks = dashboardLinkItems.map((item) => ({
  ...item,
  icon: iconsByHref[item.href],
}));
