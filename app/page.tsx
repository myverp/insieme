import Demo from "./demo/page";
import FilmWorkspace from "./film-workspace";

export default function Home({ searchParams }: { searchParams: Promise<{ joined?: string }> }) {
  if (process.env.INSIEME_MODE !== "workspace") return <Demo />;
  return <FilmWorkspace searchParams={searchParams} />;
}
