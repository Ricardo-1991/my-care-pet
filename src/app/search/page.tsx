"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MapPin, Filter, Dog } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function SearchPage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("São Paulo");
    const [accommodations, setAccommodations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const supabase = createClient();

    useEffect(() => {
        async function fetchAccommodations() {
            setLoading(true);
            const { data } = await supabase
                .from('accommodations')
                .select('*')
                .eq('is_active', true);

            if (data) {
                setAccommodations(data);
            }
            setLoading(false);
        }
        fetchAccommodations();
    }, []);

    const filteredAccommodations = accommodations.filter(acc =>
        acc.address_city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        acc.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden">
            {/* Search Header Bar / Filters */}
            <div className="border-b bg-white p-4 shadow-sm z-10 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 flex items-center bg-neutral-100 rounded-md px-3 py-2 w-full max-w-2xl">
                    <MapPin className="text-neutral-500 mr-2 h-5 w-5 shrink-0" />
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar por cidade ou nome do hotel..."
                        className="border-0 bg-transparent shadow-none focus-visible:ring-0 px-0 h-auto py-0"
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    <Button variant="outline" size="sm" className="whitespace-nowrap"><Filter className="w-4 h-4 mr-2" /> Datas</Button>
                    <Button variant="outline" size="sm" className="whitespace-nowrap">Porte</Button>
                    <Button variant="outline" size="sm" className="whitespace-nowrap">Preço Máximo</Button>
                </div>
            </div>

            {/* Main Split Content */}
            <div className="flex flex-1 overflow-hidden relative">

                {/* Left Side: List of Accommodations */}
                <div className="w-full lg:w-[600px] flex-shrink-0 overflow-y-auto p-4 bg-neutral-50">
                    {loading ? (
                        <p className="text-sm text-neutral-500 mb-4 font-medium">Buscando hotéis...</p>
                    ) : (
                        <p className="text-sm text-neutral-500 mb-4 font-medium">{filteredAccommodations.length} locais encontrados em {searchQuery || 'qualquer lugar'}</p>
                    )}

                    <div className="flex flex-col gap-4">
                        {filteredAccommodations.map((acc) => (
                            <Card
                                key={acc.id}
                                className="overflow-hidden flex flex-col sm:flex-row hover:shadow-md transition-shadow cursor-pointer border-neutral-200"
                                onClick={() => router.push(`/hotel/${acc.id}`)}
                            >
                                <div className="w-full sm:w-48 h-48 sm:h-auto bg-neutral-200 flex-shrink-0 relative overflow-hidden">
                                    {acc.primary_photo_url ? (
                                        <img src={acc.primary_photo_url} alt={acc.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="absolute inset-0 bg-blue-50 flex items-center justify-center text-primary/20">
                                            <Dog size={40} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col flex-1 p-4 bg-white">
                                    <div className="flex justify-between items-start mb-1">
                                        <p className="text-sm text-neutral-500">{acc.address_city}, {acc.address_state}</p>
                                        <span className="flex items-center text-sm font-medium">⭐ 4.9</span>
                                    </div>
                                    <h3 className="font-semibold text-lg line-clamp-1 mb-2">{acc.title}</h3>
                                    <div className="flex-1">
                                        <ul className="flex flex-wrap gap-2">
                                            {acc.accepted_pet_sizes.map(((size: string) => (
                                                <li key={size} className="bg-neutral-100 rounded-md px-2 py-0.5 text-xs text-neutral-600">{size}</li>
                                            )))}
                                        </ul>
                                    </div>
                                    <div className="mt-4 text-right">
                                        <span className="font-bold text-lg text-neutral-900">R$ {acc.base_price_per_night}</span>
                                        <span className="text-neutral-500 text-sm"> / noite</span>
                                    </div>
                                </div>
                            </Card>
                        ))}

                        {!loading && filteredAccommodations.length === 0 && (
                            <div className="text-center py-10 bg-white rounded-xl border">
                                <Dog className="w-12 h-12 mx-auto text-neutral-300 mb-2" />
                                <h3 className="font-semibold">Nenhum hotel encontrado.</h3>
                                <p className="text-sm text-neutral-500">Tente buscar por outra cidade ou limpar o filtro.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Side: Map (Mock for MVP representation) */}
                <div className="hidden lg:flex flex-1 bg-neutral-200 relative items-center justify-center border-l overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://maps.wikimedia.org/osm-intl/13/2957/4676.png')] bg-cover bg-center opacity-50" />

                    {/* Dynamic Mock Map Pins based on fetched data */}
                    {filteredAccommodations.slice(0, 4).map((acc, idx) => (
                        <div
                            key={`pin-${acc.id}`}
                            className={`absolute bg-white font-bold px-3 py-1 rounded-full shadow-lg border border-neutral-200 text-sm hover:scale-110 transition-transform cursor-pointer z-10 ${idx === 0 ? 'top-1/4 left-1/4' :
                                    idx === 1 ? 'top-1/2 left-1/2 bg-primary text-white border-primary' :
                                        idx === 2 ? 'bottom-1/3 right-1/4' : 'top-1/3 right-1/3'
                                }`}
                            onClick={() => router.push(`/hotel/${acc.id}`)}
                        >
                            R$ {acc.base_price_per_night}
                        </div>
                    ))}

                    <div className="bg-white/90 backdrop-blur-sm p-4 rounded-lg shadow-sm border border-neutral-200 max-w-sm text-center z-10 relative">
                        <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                        <h3 className="font-semibold text-lg">Integração com Cartões de Mapa</h3>
                        <p className="text-sm text-neutral-600 mt-1">O mapa real consultará a view do PostGIS via Supabase no lado do cliente.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
