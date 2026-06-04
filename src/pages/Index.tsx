import WeatherApp from "@/components/WeatherApp";

const Index = () => {
  return (
    <main className="min-h-screen px-4 py-10 md:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 text-center text-white">
          <h1 className="text-glow mb-3 font-[Space_Grotesk] text-5xl font-bold tracking-tight md:text-6xl">
            Atmos
          </h1>
          <p className="text-white/80 text-lg">
            Live weather & air quality, anywhere on Earth.
          </p>
        </header>
        <WeatherApp />
      </div>
    </main>
  );
};

export default Index;
