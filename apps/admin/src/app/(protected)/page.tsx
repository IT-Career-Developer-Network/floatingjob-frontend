export default function Home() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">대시보드</h1>
      <div className="grid auto-rows-min gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
      </div>
      <div className="min-h-64 flex-1 rounded-xl bg-muted/50" />
    </>
  );
}
