import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dog, MapPin, CheckCircle, Info, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default async function HotelDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: hotelData } = await supabase
        .from('accommodations')
        .select(`
            *,
            users:host_id (full_name)
        `)
        .eq('id', id)
        .single();

    if (!hotelData) {
        return <div className="container mx-auto py-20 text-center text-xl text-neutral-500">Hotel não encontrado.</div>;
    }

    const hostName = Array.isArray(hotelData.users)
        ? hotelData.users[0]?.full_name
        : hotelData.users?.full_name || "Anfitrião";

    const hotel = {
        id: hotelData.id,
        title: hotelData.title,
        hostName: hostName,
        rating: 4.9, // mock for MVP
        reviews: 128, // mock for MVP
        location: `${hotelData.address_city}, ${hotelData.address_state}`,
        price: hotelData.base_price_per_night,
        acceptedSizes: hotelData.accepted_pet_sizes,
        description: hotelData.description,
        rules: [
            "Somente cães castrados",
            "Cartão de vacina atualizado",
            "Trazer a própria ração",
            "Pode dormir na cama"
        ],
        primaryPhoto: hotelData.primary_photo_url,
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            {/* Header Info */}
            <div className="mb-6 fade-in">
                <h1 className="text-3xl md:text-4xl font-bold mb-2 text-neutral-900">{hotel.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-neutral-600">
                    <span className="flex items-center text-amber-600">⭐ {hotel.rating} ({hotel.reviews} avaliações)</span>
                    <span>•</span>
                    <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> {hotel.location}</span>
                    <span>•</span>
                    <span className="flex items-center underline decoration-neutral-300">Super Anfitrião</span>
                </div>
            </div>

            {/* Photo Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-10 h-64 md:h-[400px] rounded-2xl overflow-hidden">
                <div className="col-span-1 md:col-span-2 row-span-2 relative flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity bg-neutral-200">
                    {hotel.primaryPhoto ? (
                        <img src={hotel.primaryPhoto} alt={hotel.title} className="w-full h-full object-cover" />
                    ) : (
                        <Dog className="w-16 h-16 text-neutral-400" />
                    )}
                    <span className="absolute bottom-4 left-4 font-semibold text-black/50 text-sm bg-white/50 px-3 py-1 rounded-full backdrop-blur-sm">Foto Principal</span>
                </div>
                {/* Secondary Mock Photos for MVP Layout */}
                <div className="hidden md:flex bg-orange-100 items-center justify-center hover:opacity-90 transition-opacity"><Dog className="w-8 h-8 text-black/20" /></div>
                <div className="hidden md:flex bg-blue-100 items-center justify-center hover:opacity-90 transition-opacity"><Dog className="w-8 h-8 text-black/20" /></div>
                <div className="hidden md:flex bg-green-100 items-center justify-center hover:opacity-90 transition-opacity"><Dog className="w-8 h-8 text-black/20" /></div>
                <div className="hidden md:flex bg-purple-100 items-center justify-center hover:opacity-90 transition-opacity relative">
                    <Button variant="secondary" size="sm" className="absolute bottom-2 right-2 bg-white/80 backdrop-blur-sm shadow-sm hover:bg-white text-xs">Ver Todas as Fotos</Button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-12">
                {/* Left Content Area */}
                <div className="flex-1">
                    <div className="flex items-center gap-4 pb-6 border-b">
                        <div className="w-14 h-14 bg-neutral-200 rounded-full flex items-center justify-center text-xl font-bold text-neutral-500">
                            {hotel.hostName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">Hospedado por {hotel.hostName}</h2>
                            <p className="text-sm text-neutral-500">No MyCarePet desde 2026</p>
                        </div>
                    </div>

                    <div className="py-8 border-b space-y-4">
                        <div className="flex items-start gap-4">
                            <ShieldCheck className="w-6 h-6 text-primary mt-1" />
                            <div>
                                <h3 className="font-semibold text-neutral-900">Anfitrião Verificado</h3>
                                <p className="text-neutral-500 text-sm">Identidade e referências checadas previamente.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <Dog className="w-6 h-6 text-primary mt-1" />
                            <div>
                                <h3 className="font-semibold text-neutral-900">Portes Aceitos</h3>
                                <p className="text-neutral-500 text-sm">{hotel.acceptedSizes.join(", ")}</p>
                            </div>
                        </div>
                    </div>

                    <div className="py-8 border-b">
                        <h2 className="text-2xl font-semibold mb-4">Sobre este espaço</h2>
                        <p className="text-neutral-700 leading-relaxed whitespace-pre-wrap">
                            {hotel.description}
                        </p>
                    </div>

                    <div className="py-8">
                        <h2 className="text-xl font-semibold mb-4">Regras do Local</h2>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-4">
                            {hotel.rules.map((rule, idx) => (
                                <li key={idx} className="flex items-center text-neutral-700">
                                    <CheckCircle className="w-5 h-5 mr-3 text-green-500" /> {rule}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Floating Reservation Box (CTA) */}
                <div className="w-full lg:w-[400px] flex-shrink-0">
                    <Card className="sticky top-24 shadow-xl border-neutral-200 rounded-2xl overflow-hidden">
                        <CardContent className="p-6">
                            <div className="flex items-baseline gap-2 mb-6">
                                <span className="text-2xl font-bold">R$ {hotel.price}</span>
                                <span className="text-neutral-500">/ noite</span>
                            </div>

                            <div className="border rounded-xl mb-6 overflow-hidden">
                                <div className="flex divider-x border-b">
                                    <div className="p-3 w-1/2 cursor-pointer hover:bg-neutral-50 transition-colors border-r">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">Check-in</label>
                                        <div className="font-medium text-sm text-neutral-800">Adicionar data</div>
                                    </div>
                                    <div className="p-3 w-1/2 cursor-pointer hover:bg-neutral-50 transition-colors">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">Check-out</label>
                                        <div className="font-medium text-sm text-neutral-800">Adicionar data</div>
                                    </div>
                                </div>
                                <div className="p-3 cursor-pointer hover:bg-neutral-50 transition-colors flex justify-between items-center">
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block mb-1">Pets</label>
                                        <div className="font-medium text-sm text-neutral-800">0 selecionados</div>
                                    </div>
                                </div>
                            </div>

                            <Link href={`/checkout/${hotel.id}`} className="block w-full">
                                <Button size="lg" className="w-full h-14 text-base font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl transition-transform hover:scale-[1.02]">
                                    Solicitar Reserva
                                </Button>
                            </Link>

                            <p className="text-center text-xs text-neutral-500 mt-4 flex items-center justify-center gap-1">
                                <Info className="w-3 h-3" /> Você só paga o sinal da reserva.
                            </p>

                            <div className="mt-6 pt-6 border-t space-y-3">
                                <div className="flex justify-between text-neutral-600">
                                    <span className="underline">R$ {hotel.price} x 5 noites</span>
                                    <span>R$ {hotel.price * 5}</span>
                                </div>
                                <div className="flex justify-between text-neutral-600 font-medium text-primary">
                                    <span className="underline">Sinal Plataforma (20%)</span>
                                    <span>R$ {hotel.price * 5 * 0.2}</span>
                                </div>
                                <div className="flex justify-between font-bold pt-3 border-t text-lg">
                                    <span>Total da Viagem</span>
                                    <span>R$ {hotel.price * 5}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
