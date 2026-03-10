"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Calendar, Search, Dog } from "lucide-react";
import { useRouter } from "next/navigation";

export function SearchBar() {
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.push("/search");
    };

    return (
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">

            <div className="flex-1 flex items-center bg-neutral-100 rounded-md px-3 py-1">
                <MapPin className="text-neutral-500 mr-2 h-5 w-5 shrink-0" />
                <Input
                    placeholder="Onde você mora? (Ex: Centro, SP)"
                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 px-0 placeholder:text-neutral-400 font-medium"
                    required
                />
            </div>

            <div className="h-px md:h-12 w-full md:w-px bg-neutral-200" />

            <div className="flex-1 flex items-center bg-neutral-100 md:bg-transparent rounded-md px-3 py-1">
                <Calendar className="text-neutral-500 mr-2 h-5 w-5 shrink-0" />
                <Input
                    type="text"
                    placeholder="Check-in - Check-out"
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => (e.target.type = "text")}
                    className="border-0 bg-transparent shadow-none focus-visible:ring-0 px-0 text-neutral-700"
                />
            </div>

            <div className="h-px md:h-12 w-full md:w-px bg-neutral-200" />

            <div className="flex-1 flex items-center bg-neutral-100 md:bg-transparent rounded-md px-3 py-1">
                <Dog className="text-neutral-500 mr-2 h-5 w-5 shrink-0" />
                <Select>
                    <SelectTrigger className="border-0 bg-transparent shadow-none focus:ring-0 px-0">
                        <SelectValue placeholder="Porte do Pet" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="SMALL">Pequeno (até 10kg)</SelectItem>
                        <SelectItem value="MEDIUM">Médio (11 a 25kg)</SelectItem>
                        <SelectItem value="LARGE">Grande (26 a 40kg)</SelectItem>
                        <SelectItem value="GIANT">Gigante (+40kg)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Button type="submit" size="lg" className="w-full md:w-auto h-12 md:h-auto px-8 gap-2 shrink-0 rounded-md transition-transform hover:scale-105">
                <Search className="h-4 w-4" /> Buscar
            </Button>
        </form>
    )
}
