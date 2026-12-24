import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Compass,
  DiplomaCheck,
  Globe,
  HandHeart,
  Handshake,
  Heart,
  Leaf,
  MapPoint,
  ShieldCheck,
  Tree,
  Users,
} from "reicon-react";
import AnimatedSection from "@/components/AnimatedSection";
import CorrientesMap from "@/components/CorrientesMap";
import DonationBanner from "@/components/DonationBanner";
import HeroScene from "@/components/HeroScene";
import ImpactSection from "@/components/ImpactSection";
import ProductsCarousel from "@/components/ProductsCarousel";
import StatsCounter from "@/components/StatsCounter";
import { getNoticiaExcerpt, getPublishedNoticias } from "@/lib/noticias";
import { getPublicConfiguration } from "@/lib/configuracion";
import { listProductos, listProgramasDonacion } from "@/lib/amplify-data";

export const dynamic = "force-dynamic";

const stats = [
  { value: 90, suffix: "+", label: "Voluntarios", Icon: Users },
  { value: 1000, suffix: "+", label: "Estudiantes alcanzados", Icon: Leaf },
  { value: 15, suffix: "+", label: "Programas impulsados", Icon: Compass },
  { value: 100, suffix: "+", label: "Emprendedores sustentables", Icon: Tree },
];

const institutionalCredentials = [
  {
    Icon: ShieldCheck,
    title: "Fundación constituida",
    detail: "Desde 2023 contamos con personería jurídica formal en la provincia de Corrientes.",
  },
  {
    Icon: Globe,
    title: "LCOY 2022 y red global",
    detail: "Organizamos la Cumbre Climática de las Juventudes (+400 jóvenes de 20 provincias) y participamos en RCOY, COY y C40.",
  },
  {
    Icon: DiplomaCheck,
    title: "Incidencia concreta",
    detail: "Impulsamos políticas locales como la ordenanza municipal \"Corrientes sin colillas\".",
  },
  {
    Icon: Leaf,
    title: "Educación en territorio",
    detail: "Más de 300 estudiantes de 10 escuelas participaron en talleres del programa Ñangareko Yvy.",
  },
];

const territorialFronts = [
  {
    title: "Escuelas y juventudes",
    detail: "Talleres participativos y formación ambiental en instituciones educativas de Corrientes.",
  },
  {
    title: "Humedales y reservas urbanas",
    detail: "Actividades de cuidado, limpieza y visibilización en espacios como el Parque Caraguatá.",
  },
  {
    title: "Economía circular local",
    detail: "Articulación y fortalecimiento para más de 100 emprendimientos sustentables.",
  },
  {
    title: "Agenda pública del NEA",
    detail: "Representación regional en foros nacionales e internacionales de acción climática.",
  },
];

const communityVoices = [
  {
    area: "Educación ambiental · Ñangareko Yvy",
    quote:
      "Llevar el debate climático al aula con juegos, datos locales y escucha activa convierte la preocupación de las juventudes en proyectos reales dentro de sus escuelas.",
    attribution: "Equipo de Educación Ambiental",
    image: "/Concientizacion/concientizacion2.png",
    alt: "Talleres educativos y preparación del suelo junto a la comunidad",
  },
  {
    area: "Participación ciudadana · Voluntariado",
    quote:
      "Más de 90 personas sostienen jornadas en territorio, relevamientos y campañas de concientización demostrando que organizarse transforma la realidad cercana.",
    attribution: "Voluntariado en territorio",
    image: "/participacion-ciudadana/Participacion-ciudadana.jpg",
    alt: "Personas voluntarias participando en una jornada socioambiental",
  },
  {
    area: "Economía circular · Red Sustentable",
    quote:
      "Acompañar a emprendedores que producen con criterio ambiental fortalece la economía local mientras reduce residuos e impulsa hábitos responsables en Corrientes.",
    attribution: "Red de Emprendedores Sustentables",
    image: "/accion-climatica/accion-climatica-1.jpg",
    alt: "Acción climática y articulación comunitaria en el NEA",
  },
];

const territoryMoments = [
  {
    label: "Educación ambiental",
    title: "Aprender para cuidar",
    image: "/Concientizacion/concientizacion.jpg",
    alt: "Taller de educación ambiental en Corrientes",
    href: "#areas-de-impacto",
  },
  {
    label: "Participación ciudadana",
    title: "Hacerlo en comunidad",
    image: "/participacion-ciudadana/Participacion-ciudadana.jpg",
    alt: "Personas participando en una jornada ambiental",
    href: "#voces",
  },
  {
    label: "Acción climática",
    title: "Cuidar el territorio",
    image: "/quienes-somos/accion-local-crisis-global.jpg",
    alt: "Acción local de la fundación frente a la crisis climática",
    href: "#territorio",
  },
];

const participationWays = [
  {
    Icon: Heart,
    eyebrow: "Aporte económico",
    title: "Doná a un programa activo",
    description:
      "Elegí una línea de trabajo vigente y realizá tu contribución directa por Mercado Pago para sostener acciones continuas.",
    cta: "Ir a donaciones",
    href: "/donaciones",
    primary: true,
  },
  {
    Icon: HandHeart,
    eyebrow: "Voluntariado y talento",
    title: "Sumate al equipo",
    description:
      "Participá en jornadas territoriales, investigación, comunicación o talleres educativos según tu tiempo y habilidades.",
    cta: "Trabajá con nosotros",
    href: "/trabaja-con-nosotros",
    primary: false,
  },
  {
    Icon: Handshake,
    eyebrow: "Instituciones y empresas",
    title: "Proponé una alianza",
    description:
      "Articulamos con escuelas, municipios, organizaciones y empresas para multiplicar proyectos de impacto en la región.",
    cta: "Contactanos",
    href: "/contacto",
    primary: false,
  },
];

const fallbackNewsCovers = [
  "/hero-section/imagen-hero1.jpg",
  "/hero-section/imagen-hero2.jpg",
  "/hero-section/imagen-hero3.jpeg",
  "/hero-section/imagen-hero4.jpg",
];

async function getFeaturedProductos() {
  try {
    return (await listProductos({ activeOnly: true })).slice(0, 12);
  } catch (error) {
    console.error("Error cargando productos destacados:", error);
    return [];
  }
}

async function getActiveProgramas() {
  try {
    return await listProgramasDonacion({ activeOnly: true });
  } catch (error) {
    console.error("Error cargando programas de donación:", error);
    return [];
  }
}

const formatDate = (date: Date | string | null) =>
  date
    ? new Date(date).toLocaleDateString("es-AR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Sin fecha";

export default async function HomePage() {
  const [latestNoticias, featuredProductos, activeProgramas, configuration] = await Promise.all([
    getPublishedNoticias({ limit: 3 }),
    getFeaturedProductos(),
    getActiveProgramas(),
    getPublicConfiguration(),
  ]);
  const featuredNews = latestNoticias[0];

  return (
    <>
      <HeroScene intro={configuration.homeIntro} />

      <section id="mision" className="relative isolate overflow-hidden dark-section">
        <div className="absolute inset-0 z-0">
          <Image
            src="/nuestra-razon-de-ser/Nuestra-razon-de-ser.jpg"
            alt="Nuestra razón de ser - Correntinos contra el cambio climático"
            fill
            sizes="100vw"
            quality={88}
            loading="eager"
            className="object-cover object-[50%_44%]"
          />
          <div className="mision-shade absolute inset-0 z-[1]" />
        </div>
        <div className="section-container relative z-10 !py-14 sm:!py-20">
          <AnimatedSection>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:items-end lg:gap-12">
              <div>
                <span className="section-label !text-[var(--dorado-suave)]">Nuestra razón de ser</span>
                <h2 className="section-title max-w-4xl !text-white">
                  El cambio empieza en nuestro territorio.
                </h2>
              </div>
              <p className="border-t border-white/35 pt-6 text-lg leading-relaxed text-white/90">
                Cuidamos humedales, biodiversidad y comunidades a través de una acción sostenida,
                cercana y colectiva.
              </p>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <section className="border-b border-[var(--border)] bg-[var(--papel)]">
        <div className="section-container !py-12 sm:!py-14">
          <AnimatedSection>
            <div className="grid gap-5 border-b border-[var(--border-strong)] pb-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
              <div>
                <span className="section-label">
                  <MapPoint size={15} /> Corrientes en acción
                </span>
                <h2 className="section-title">Del aula al territorio.</h2>
              </div>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--gris-calido)] sm:text-lg">
                La fundación conecta educación, participación e incidencia para que el cuidado del ambiente se convierta en decisiones y acciones concretas.
              </p>
            </div>
          </AnimatedSection>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {territoryMoments.map((moment, index) => (
              <AnimatedSection key={moment.title} delay={index * 70}>
                <Link href={moment.href} className="territory-photo-card group relative block aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image
                    src={moment.image}
                    alt={moment.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    quality={80}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#071f17e8] via-[#071f1740] to-transparent" />
                  <span className="absolute inset-x-4 bottom-4 text-white">
                    <span className="block text-xs font-bold uppercase tracking-[0.1em] text-[var(--dorado-suave)]">{moment.label}</span>
                    <span className="mt-1 block font-display text-2xl leading-tight">{moment.title}</span>
                  </span>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <ImpactSection />

      <DonationBanner programas={activeProgramas} whatsapp={configuration.whatsapp} />

      <section id="impacto-numeros" className="paper-section">
        <div className="section-container !py-16 sm:!py-20">
          <AnimatedSection>
            <div className="grid gap-6 border-b border-[var(--border-strong)] pb-8 lg:grid-cols-2 lg:items-end">
              <div>
                <span className="section-label">Impacto y transparencia</span>
                <h2 className="section-title">Resultados que vuelven al territorio.</h2>
              </div>
              <p className="text-[var(--gris-calido)]">
                Medimos nuestro trabajo, rendimos cuentas de forma abierta y fortalecemos redes locales e internacionales.
              </p>
            </div>
          </AnimatedSection>
          <div className="stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.Icon;
              return (
                <AnimatedSection key={stat.label} delay={index * 70} className="h-full">
                  <div className="stat-item flex flex-col">
                    <Icon size={25} className="text-[var(--verde-hoja)]" />
                    <div className="mt-10">
                      <StatsCounter value={stat.value} suffix={stat.suffix} />
                      <p className="mt-2 text-sm text-[var(--gris-calido)]">{stat.label}</p>
                    </div>
                  </div>
                </AnimatedSection>
              );
            })}
          </div>

          <div className="mt-10 border-t border-[var(--border-strong)] pt-10">
            <AnimatedSection>
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="section-label">Respaldo institucional</span>
                  <h3 className="text-2xl sm:text-3xl">Trayectoria verificable desde Corrientes.</h3>
                </div>
                <Link href="/quienes-somos" className="action-link">
                  Conocé nuestra historia y valores <ArrowRight size={17} />
                </Link>
              </div>
            </AnimatedSection>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {institutionalCredentials.map((item, index) => {
                const Icon = item.Icon;
                return (
                  <AnimatedSection key={item.title} delay={index * 65} className="h-full">
                    <article className="surface-card flex h-full flex-col !p-5">
                      <span className="impact-icon !h-10 !w-10">
                        <Icon size={20} />
                      </span>
                      <h4 className="mt-4 font-sans text-base font-bold text-[var(--verde-profundo)]">
                        {item.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--gris-calido)]">
                        {item.detail}
                      </p>
                    </article>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="territorio" className="border-y border-[var(--border)] bg-white">
        <div className="section-container !py-16 sm:!py-20">
          <AnimatedSection>
            <div className="mb-10 grid gap-6 border-b border-[var(--border)] pb-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
              <div>
                <span className="section-label">
                  <MapPoint size={15} /> Dónde actuamos
                </span>
                <h2 className="section-title">Raíz en Corrientes, proyección en el NEA.</h2>
              </div>
              <p className="text-[var(--gris-calido)]">
                Cada proyecto responde a problemáticas reales de nuestra provincia y articula comunidades, escuelas e instituciones.
              </p>
            </div>
          </AnimatedSection>

          <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {territorialFronts.map((front, index) => (
              <AnimatedSection key={front.title} delay={index * 60}>
                <div className="border-l-2 border-[var(--verde-hoja)] pl-4">
                  <h3 className="font-sans text-base font-bold text-[var(--verde-profundo)]">
                    {front.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--gris-calido)]">
                    {front.detail}
                  </p>
                </div>
              </AnimatedSection>
            ))}
          </div>

          <AnimatedSection delay={100}>
            <CorrientesMap />
          </AnimatedSection>
        </div>
      </section>

      <section id="voces" className="paper-section">
        <div className="section-container !py-16 sm:!py-20">
          <AnimatedSection>
            <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border-strong)] pb-7 sm:flex-row sm:items-end">
              <div>
                <span className="section-label">En primera persona</span>
                <h2 className="section-title">Así se construye el cambio en comunidad.</h2>
              </div>
              <Link href="/trabaja-con-nosotros" className="action-link">
                Sumate al equipo <ArrowRight size={17} />
              </Link>
            </div>
          </AnimatedSection>

          <div className="grid gap-6 md:grid-cols-3">
            {communityVoices.map((voice, index) => (
              <AnimatedSection key={voice.area} delay={index * 80} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--verde-palido)]">
                    <Image
                      src={voice.image}
                      alt={voice.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="tag">{voice.area}</span>
                    <blockquote className="mt-4 flex-1 text-base leading-relaxed text-[var(--verde-profundo)]">
                      “{voice.quote}”
                    </blockquote>
                    <p className="mt-5 border-t border-[var(--border)] pt-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--verde-hoja)]">
                      {voice.attribution}
                    </p>
                  </div>
                </article>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section id="ultimas-noticias" className="border-t border-[var(--border)] bg-white">
        <div className="section-container !py-16 sm:!py-20">
          <AnimatedSection>
            <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border)] pb-7 sm:flex-row sm:items-end">
              <div>
                <span className="section-label">Desde el territorio</span>
                <h2 className="section-title">Historias desde el territorio.</h2>
              </div>
              <Link href="/noticias" className="action-link">
                Ver todas las noticias <ArrowRight size={18} />
              </Link>
            </div>
          </AnimatedSection>

          {featuredNews ? (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
              <AnimatedSection>
                <article className="group grid gap-6">
                  <Link href={`/noticias/${featuredNews.id}`} className="news-card-image relative block aspect-[16/10] overflow-hidden">
                    <Image
                      src={featuredNews.imagen_url ?? fallbackNewsCovers[0]}
                      alt={featuredNews.titulo}
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                      quality={88}
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="border-t border-[var(--border-strong)] pt-5">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--verde-hoja)]">
                      <Calendar size={16} /> {formatDate(featuredNews.fecha_publicacion)}
                    </p>
                    <h3 className="mt-5 text-3xl sm:text-4xl">{featuredNews.titulo}</h3>
                    <p className="mt-4 line-clamp-3 text-[var(--gris-calido)]">
                      {getNoticiaExcerpt(featuredNews.contenido, 190)}
                    </p>
                    <Link href={`/noticias/${featuredNews.id}`} className="action-link mt-7">
                      Leer artículo <ArrowRight size={18} />
                    </Link>
                  </div>
                </article>
              </AnimatedSection>
              <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {latestNoticias.slice(1).map((noticia, index) => (
                  <AnimatedSection key={noticia.id} delay={index * 85}>
                    <article className="group grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
                      <Link href={`/noticias/${noticia.id}`} className="news-card-image relative aspect-[4/3] overflow-hidden">
                        <Image
                          src={noticia.imagen_url ?? fallbackNewsCovers[(index + 1) % fallbackNewsCovers.length]}
                          alt={noticia.titulo}
                          fill
                          sizes="144px"
                          quality={78}
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </Link>
                      <div>
                        <p className="text-xs text-[var(--gris-calido)]">{formatDate(noticia.fecha_publicacion)}</p>
                        <h3 className="mt-2 !text-xl transition-colors group-hover:!text-[var(--verde-hoja)]">
                          {noticia.titulo}
                        </h3>
                        <Link href={`/noticias/${noticia.id}`} className="action-link mt-3 !text-xs">
                          Abrir <ArrowRight size={15} />
                        </Link>
                      </div>
                    </article>
                  </AnimatedSection>
                ))}
              </div>
            </div>
          ) : (
            <AnimatedSection>
              <div className="border-y border-[var(--border)] py-10">
                <h3>Las novedades están en camino.</h3>
                <p className="mt-2 text-[var(--gris-calido)]">
                  Cuando publiquemos nuevas historias, las vas a encontrar acá.
                </p>
              </div>
            </AnimatedSection>
          )}
        </div>
      </section>

      <section id="participar" className="warm-section border-y border-[var(--dorado)]/25">
        <div className="section-container !py-16 sm:!py-20">
          <AnimatedSection>
            <div className="mb-10 grid gap-6 border-b border-[var(--border-strong)] pb-8 lg:grid-cols-2 lg:items-end">
              <div>
                <span className="section-label">Cómo ser parte</span>
                <h2 className="section-title">Tres formas concretas de involucrarte hoy.</h2>
              </div>
              <p className="text-[var(--gris-calido)]">
                Ya sea con un aporte económico, tiempo como voluntario o una alianza institucional, tu participación multiplica el impacto.
              </p>
            </div>
          </AnimatedSection>

          <div className="grid gap-6 md:grid-cols-3">
            {participationWays.map((way, index) => {
              const Icon = way.Icon;
              return (
                <AnimatedSection key={way.title} delay={index * 80} className="h-full">
                  <article className="surface-card flex h-full flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <span className="impact-icon">
                        <Icon size={22} />
                      </span>
                      <span className="tag">{way.eyebrow}</span>
                    </div>
                    <h3 className="mt-6 text-2xl">{way.title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--gris-calido)]">
                      {way.description}
                    </p>
                    <div className="mt-7">
                      <Link
                        href={way.href}
                        className={way.primary ? "action-primary w-full justify-center" : "action-link"}
                      >
                        {way.cta} <ArrowRight size={17} />
                      </Link>
                    </div>
                  </article>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      <ProductsCarousel productos={featuredProductos} />
    </>
  );
}
