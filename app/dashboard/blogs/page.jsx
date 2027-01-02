"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import axios from "axios";
import Link from "next/link";
import { getCookie } from "cookies-next";
import HistorialAuditoria from "./components/HistorialAuditoria";
import { useAuth } from "../../context/AuthContext";
import Borradores from "./borradores/page";
import url from "../../../api/url";
import { normalizeText } from "@/utils/normalizeText";
import {
  Search,
  Eye,
  Trash2,
  Loader2,
  RefreshCw,
  Pencil,
  Plus,
  ChevronLeft,
  ChevronRight,
  FileText,
  User,
  X,
  PlusCircleIcon,
  History,
  FilePen,
} from "lucide-react";
import auth_service from "../users/services/auth.service";

export default function Page() {
  const { user, hasPermission, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [allBlogs, setAllBlogs] = useState([]);
  const [myBlogs, setMyBlogs] = useState([]);
  const [displayedBlogs, setDisplayedBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const blogsPerPage = 5;

  const id_empleado = getCookie("empleado")
    ? JSON.parse(getCookie("empleado")).id_empleado
    : -1;

  useEffect(() => {
    if (!authLoading && user && !hasPermission("ver-blogs")) {
      router.push("/dashboard/main");
    }
  }, [user, authLoading, hasPermission, router]);

  useEffect(() => {
    if (user === null) return; // Espera a que se cargue el usuario

    if (!hasPermission("ver-blogs")) {
      Swal.fire({
        title: "Acceso denegado",
        text: "No tienes permisos para ver esta sección",
        icon: "error",
        confirmButtonText: "Aceptar",
      }).then(() => {
        router.replace("/dashboard/main");
      });
    } else {
      fetchData(); // Solo ejecuta si tiene permiso
    }
  }, [user]);

  useEffect(() => {
    filterBlogs();
  }, [activeFilter, searchQuery, allBlogs, myBlogs]);

  useEffect(() => {
    paginateBlogs();
  }, [filteredBlogs, currentPage]);

  const filterBlogs = () => {
    const sourceData = activeFilter === "all" ? allBlogs : myBlogs;

    if (!searchQuery.trim()) {
      setFilteredBlogs(sourceData);
      setCurrentPage(1);
      return;
    }

    const query = normalizeText(searchQuery).trim();
    const filtered = sourceData.filter((blog) =>
      normalizeText(blog.titulo).includes(query),
    );

    setFilteredBlogs(filtered);
    setCurrentPage(1);
  };

  const paginateBlogs = () => {
    const startIndex = (currentPage - 1) * blogsPerPage;
    const endIndex = startIndex + blogsPerPage;
    setDisplayedBlogs(filteredBlogs.slice(startIndex, endIndex));
  };

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredBlogs.length / blogsPerPage));
  }, [filteredBlogs]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  async function fetchData() {
    try {
      setIsRefreshing(true);

      const [responseTodos, responseMe] = await Promise.all([
        axios.get(`${url}/api/cards/blog`, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }),
        axios.get(`${url}/api/cards/blog/${id_empleado}`, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }),
      ]);

      if (responseTodos.status === 200 && responseMe.status === 200) {
        // Filtramos solo los publicados
        const publicadosTodos = responseTodos.data
        const publicadosMios = responseMe.data

        setAllBlogs(publicadosTodos);
        setMyBlogs(publicadosMios);
        setFilteredBlogs(
          activeFilter === "all" ? publicadosTodos : publicadosMios,
        );
        setCurrentPage(1);
      } else {
        showError("Ocurrió un error al cargar los blogs.");
      }
    } catch (error) {
      showError("Ocurrió un error inesperado.");
      console.error(error);
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  }

  function confirmDelete(id) {
    Swal.fire({
      title: "¿Eliminar este blog?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#f43f5e",
      cancelButtonColor: "rgb(140, 82, 255)",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      buttonsStyling: true,
      customClass: {
        confirmButton: "!px-6",
        cancelButton: "!px-6",
      },
    }).then((result) => {
      if (result.isConfirmed) {
        deleteBlog(id);
      }
    });
  }

  async function deleteBlog(id) {
    try {
      const response = await axios.delete(`${url}/api/blogs/${id}`, {
        headers: {
          Authorization: `Bearer ${getCookie("token")}`,
        },
      });

      if (response.status === 200) {
        Swal.fire({
          title: "Blog eliminado",
          text: "El blog ha sido eliminado exitosamente",
          icon: "success",
          confirmButtonText: "Aceptar",
          confirmButtonColor: "#0ea5e9",
        });
        fetchData();
      } else {
        showError("No se pudo eliminar el blog.");
      }
    } catch (error) {
      showError("Ocurrió un error al eliminar el blog.");
      console.error(error);
    }
  }

  function showError(message) {
    Swal.fire({
      title: "Error",
      text: message,
      icon: "error",
      confirmButtonText: "Aceptar",
      confirmButtonColor: "#0ea5e9",
    });
  }

  const EmptyState = ({ message, icon }) => (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">
        No hay blogs disponibles
      </h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-md mb-6">
        {message}
      </p>
      <Link
        href="/edition"
        className="inline-flex items-center px-4 py-2 bg-[rgba(140,82,255,1)] text-white rounded-lg hover:bg-[rgba(186,148,255,1)] transition-colors"
      >
        <Plus className="w-4 h-4 mr-2" />
        Crear nuevo blog
      </Link>
    </div>
  );

  const EstadoBadge = ({ estado }) => (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
        estado === 1
          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
          : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
      }`}
    >
      {estado === 1 ? "Publicado" : "Borrador"}
    </span>
  );

  // Componente para la vista de tarjetas (móvil)
  const BlogCard = ({ blog }) => (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
              ID: {blog.id_card}
            </span>
          </div>
          <h3 className="font-medium text-slate-900 dark:text-slate-100 mb-1 line-clamp-2">
            {blog.titulo}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-2">
            {blog.descripcion}
          </p>
        </div>
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 ml-3 flex-shrink-0">
          <img
            src={blog.public_image || "/placeholder.svg"}
            alt={blog.titulo}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium">Autor:</span>{" "}
            {blog.empleado?.nombre || "Desconocido"}
          </span>
          <EstadoBadge estado={blog.estado_publicacion} />
        </div>

        <div className="flex gap-2">
          <Link
            href={`/blog/plantilla${blog.id_plantilla}/${blog.blog.link}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 p-2 bg-sky-50 dark:bg-sky-900 text-sky-600 dark:text-sky-400 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-800 transition-colors text-sm"
            title="Ver blog"
          >
            <Eye className="w-4 h-4" />
            Ver
          </Link>
          <Link
            href={`/edition?mode=edit&id=${blog.id_blog}`}
            className="flex-1 flex items-center justify-center gap-2 p-2 bg-amber-50 dark:bg-amber-900 text-amber-600 dark:text-amber-400 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-800 transition-colors text-sm"
            title="Editar blog"
          >
            <Pencil className="w-4 h-4" />
            Editar
          </Link>
          {hasPermission("eliminar-blogs") && (
            <button
              onClick={() => confirmDelete(blog.id_blog)}
              className="flex items-center justify-center p-2 bg-rose-50 dark:bg-rose-900 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-800 transition-colors"
              title="Eliminar blog"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (!user || !hasPermission("ver-blogs")) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        Redirigiendo...
      </div>
    );
  }

  return (
    <main className="p-6 flex flex-col w-full  bg-slate-50 dark:bg-slate-900">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-1">
              Gestión de Blogs
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Administra y visualiza todos los blogs de la plataforma
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 w-full lg:w-auto">
            <div className="w-full lg:w-64 shrink-0">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Buscar por título..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="w-full sm:w-64 pl-10 pr-10 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2 flex-wrap lg:justify-end min-w-0">
              <button
                onClick={() => handleFilterChange("all")}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                  activeFilter === "all"
                    ? "bg-[rgba(140,82,255,0.15)] dark:bg-[rgba(140,82,255,0.15)] text-[rgba(140,82,255,1)] border-sky-200 dark:border-sky-200"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Todos</span>
              </button>

              <button
                onClick={() => handleFilterChange("mine")}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                  activeFilter === "mine"
                    ? "bg-[rgba(140,82,255,0.15)] dark:[rgba(140,82,255,0.15)] text-[rgba(140,82,255,1)] border-sky-200 dark:border-sky-200"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Mis blogs</span>
              </button>

              <button
                onClick={fetchData}
                disabled={isRefreshing}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                  isRefreshing
                    ? "opacity-70 cursor-not-allowed bg-slate-50 dark:bg-slate-700 text-slate-400 border-slate-200 dark:border-slate-600"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
                title="Actualizar datos"
              >
                {isRefreshing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
              </button>

              <Link
                href="/edition"
                className="flex items-center gap-2 px-3 py-2 bg-[rgba(140,82,255,1)] text-white rounded-lg hover:bg-[rgba(186,148,255,1)] transition-colors"
              >
                <PlusCircleIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Crear Nuevo</span>
              </Link>
              {auth_service.hasRole("administrador, marketing") && (
                <>
                  {/* Botón pequeño solo icono - Historial */}
                  <Link
                    href="/dashboard/blogs/historial"
                    title="Historial de cambios"
                    className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg 
                                        hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors flex items-center justify-center"
                  >
                    <History className="w-4 h-4" />
                  </Link>
                  {/* Botón borradores */}
                  <Link
                    href="/dashboard/blogs/borradores"
                    title="Borradores"
                    className="p-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-lg 
                                        hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors flex items-center justify-center"
                  >
                    <FilePen className="w-4 h-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
          <Loader2 className="h-10 w-10 text-sky-600 animate-spin mb-4" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Cargando blogs...
          </p>
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm">
          <EmptyState
              message={
                searchQuery.trim()
                    ? `No se encontraron blogs que coincidan con "${searchQuery.trim()}". Intenta con otro título.`
                    : activeFilter === "all"
                        ? "No hay blogs disponibles en la plataforma. ¡Crea el primero!"
                        : "No has creado ningún blog todavía. ¡Comienza a compartir tu conocimiento!"
              }
              icon={
                searchQuery.trim() ? (
                    <Search className="w-6 h-6 text-slate-400" />
                ) : activeFilter === "all" ? (
                    <FileText className="w-6 h-6 text-slate-400" />
                ) : (
                    <User className="w-6 h-6 text-slate-400" />
                )
              }
          />
        </div>
      ) : (
        <>
          {/* se oculto la tabla cuando se renderizaba en mobile */}
          <div className="hidden lg:block bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-y-auto mb-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#8c52ff] text-center">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Título
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Descripción
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Imagen
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Autor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-white uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayedBlogs.map((blog, index) => (
                    <tr
                      key={`blog-${blog.id_card}`}
                      className={`${
                        index % 2 === 0
                          ? "bg-white dark:bg-slate-900"
                          : "bg-slate-50 dark:bg-slate-700"
                      } hover:bg-neutral-200 transition-colors ${
                        index !== displayedBlogs.length - 1
                          ? "border-b border-slate-100 dark:border-slate-700"
                          : ""
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-200">
                        {blog.id_card}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-200 max-w-[200px] truncate">
                        {blog.titulo}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-200 max-w-[300px] truncate">
                        {blog.descripcion}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-200">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700">
                          <img
                            src={blog.public_image || "/placeholder.svg"}
                            alt={blog.titulo}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-200">
                        {blog.empleado.nombre || "Desconocido"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <EstadoBadge estado={blog.estado_publicacion} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/blog/plantilla${blog.id_plantilla}/${blog.blog.link}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-sky-50 dark:bg-sky-900 text-sky-600 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-800 transition-colors"
                            title="Ver blog"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            //href={`/edition/modify/plantillas/plantilla${blog.id_plantilla}/?id_blog=${blog.id_blog}`}
                            href={`/edition?mode=edit&id=${blog.id_blog}`}
                            className="p-2 bg-amber-50 dark:bg-amber-900 text-amber-600 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-800 transition-colors"
                            title="Editar blog"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>

                          {auth_service.hasPermission("eliminar-blogs") && (
                            <button
                              onClick={() => confirmDelete(blog.id_blog)}
                              className="p-2 bg-rose-50 dark:bg-rose-900 text-rose-600 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-800 transition-colors"
                              title="Eliminar blog"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/*Paginación (escritorio) */}
          {totalPages > 1 && (
            <div className="hidden lg:flex items-center justify-between bg-white dark:bg-slate-800 rounded-xl shadow-sm p-4 mb-6">
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Mostrando{" "}
                <span className="font-medium">{displayedBlogs.length}</span> de{" "}
                <span className="font-medium">{filteredBlogs.length}</span>{" "}
                blogs
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg border ${
                    currentPage === 1
                      ? "bg-slate-50 dark:bg-slate-700 text-slate-400 border-slate-200 dark:border-slate-600 cursor-not-allowed"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={`page-desktop-${page}`}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 rounded-lg border ${
                        currentPage === page
                          ? "bg-[rgba(140,82,255,1)] dark:bg-[rgba(140,82,255,1)] text-white border-sky-200 font-medium hover:text-black hover:bg-slate-50 dark:hover:text-white dark:hover:bg-slate-700"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg border ${
                    currentPage === totalPages
                      ? "bg-slate-50 dark:bg-slate-700 text-slate-400 border-slate-200 dark:border-slate-600 cursor-not-allowed"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Vista de tarjetas para pantallas pequeñas y medianas */}
          <div className="lg:hidden space-y-4 mb-6">
            {displayedBlogs.map((blog) => (
              <BlogCard key={`blog-card-${blog.id_card}`} blog={blog} />
            ))}

            {/* Paginación (móvil) */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm p-4 sticky bottom-0 w-full overflow-hidden">
                {/* Texto indicativo */}
                <div className="text-sm text-slate-500 dark:text-slate-400 text-center sm:text-left">
                  Mostrando{" "}
                  <span className="font-medium">{displayedBlogs.length}</span>{" "}
                  de <span className="font-medium">{filteredBlogs.length}</span>{" "}
                  blogs
                </div>

                {/* Botones de paginación con ajuste flexible */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-full">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className={`p-2 rounded-lg border ${
                      currentPage === 1
                        ? "bg-slate-50 dark:bg-slate-700 text-slate-400 border-slate-200 dark:border-slate-600 cursor-not-allowed"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={`page-mobile-${page}`}
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm rounded-lg border ${
                          currentPage === page
                            ? "bg-sky-50 dark:bg-sky-900 text-sky-600 border-sky-200 dark:border-sky-700 font-medium"
                            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}

                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded-lg border ${
                      currentPage === totalPages
                        ? "bg-slate-50 dark:bg-slate-700 text-slate-400 border-slate-200 dark:border-slate-600 cursor-not-allowed"
                        : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
      {mostrarHistorial && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 mt-6">
          <HistorialAuditoria />
        </div>
      )}
    </main>
  );
}
