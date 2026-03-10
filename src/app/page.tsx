import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Dog, MapPin } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { SearchBar } from "@/components/SearchBar";

export default async function Home() {
  const supabase = await createClient();
  // Fetch from the real accommodations table
  const { data: accommodations } = await supabase
    .from('accommodations')
    .select('*')
    .eq('is_active', true)
    .limit(4);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative px-4 pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden bg-primary/5">
        <div className="container mx-auto max-w-5xl relative z-10 flex flex-col items-center text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-900 mb-6 drop-shadow-sm">
            Férias para você, <br className="hidden md:block" />
            <span className="text-primary">alegria para o seu pet.</span>
          </h1>
          <p className="text-lg md:text-xl text-neutral-600 mb-10 max-w-2xl px-4">
            Encontre lares amorosos e hotéis de confiança na sua região para hospedar o seu cachorro enquanto você viaja tranquilo.
          </p>

          <Card className="w-full max-w-4xl shadow-xl border-0 overflow-visible bg-white/95 backdrop-blur-sm">
            <CardContent className="p-2 md:p-3">
              <SearchBar />
            </CardContent>
          </Card>
        </div>

        {/* Decorative elements behind hero */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute top-1/4 right-0 -translate-y-1/2 translate-x-1/3 w-80 h-80 bg-orange-400/20 rounded-full blur-3xl opacity-50 pointer-events-none" />
      </section>

      {/* Featured Properties Section */}
      <section className="py-16 md:py-24 px-4 bg-white flex-1 container mx-auto">
        <div className="mb-12 text-center md:text-left">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Anfitriões em alta perto de você</h2>
          <p className="text-neutral-500 text-lg">Os hotéis domiciliares mais bem avaliados e recomendados.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(!accommodations || accommodations.length === 0) && (
            <div className="col-span-full py-12 text-center text-neutral-500">
              Nenhum hotel cadastrado ainda. Use o painel de anfitrião para gerar hotéis de teste!
            </div>
          )}

          {accommodations?.map((hotel) => (
            <Link key={hotel.id} href={`/hotel/${hotel.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-all border-neutral-200 group cursor-pointer h-full flex flex-col">
                <div className="aspect-[4/3] bg-neutral-200 relative overflow-hidden">
                  {/* Note: In a real app we use next/image. Using img for MVP simplicity */}
                  {hotel.primary_photo_url ? (
                    <img
                      src={hotel.primary_photo_url}
                      alt={hotel.title}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-blue-100 flex items-center justify-center text-primary/30 group-hover:scale-105 transition-transform duration-500">
                      <Dog size={48} />
                    </div>
                  )}
                  {hotel.is_active && (
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur text-xs font-semibold px-2 py-1 rounded-md shadow-sm">
                      Disponível
                    </div>
                  )}
                </div>
                <CardHeader className="p-4 pb-2">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{hotel.title}</h3>
                  </div>
                  <p className="text-sm text-neutral-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {hotel.address_city}, {hotel.address_state}
                  </p>
                </CardHeader>
                <CardContent className="p-4 pt-0 text-sm text-neutral-600 flex-1">
                  <ul className="flex flex-wrap gap-2 mb-3">
                    {hotel.accepted_pet_sizes.map((size: string) => (
                      <li key={size} className="bg-neutral-100 rounded-full px-2 py-0.5 text-xs">{size}</li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="p-4 pt-0 border-t mt-auto">
                  <div className="w-full flex justify-between items-center pt-3">
                    <div>
                      <span className="font-bold text-lg text-neutral-900">R$ {hotel.base_price_per_night}</span>
                      <span className="text-neutral-500 text-sm"> / noite</span>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
