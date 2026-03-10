import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, ChevronRight } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: accommodation } = await supabase
        .from('accommodations')
        .select('*')
        .eq('id', id)
        .single();

    if (!accommodation) {
        return <div className="text-center py-20">Acomodação não encontrada.</div>;
    }

    // Default simulation for MVP MVP
    const nights = 5;
    const total = accommodation.base_price_per_night * nights;
    const deposit = total * 0.2; // 20% Sinal

    // Mock dates for MVP view
    const defaultCheckIn = new Date();
    defaultCheckIn.setDate(defaultCheckIn.getDate() + 7);
    const defaultCheckOut = new Date(defaultCheckIn);
    defaultCheckOut.setDate(defaultCheckOut.getDate() + nights);

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <div className="mb-8 flex items-center text-sm font-medium text-neutral-500">
                <Link href={`/hotel/${id}`} className="hover:text-primary transition-colors">Voltar</Link>
                <ChevronRight className="w-4 h-4 mx-2" />
                <span className="text-neutral-900">Checkout e Pagamento do Sinal</span>
            </div>

            <div className="flex flex-col md:flex-row gap-10">
                {/* Left Side: Form and Details */}
                <div className="flex-1">
                    <h1 className="text-3xl font-bold mb-8">Confirme e Pague o Sinal</h1>

                    <div className="mb-10 pb-8 border-b">
                        <h2 className="text-xl font-semibold mb-4">Sua Viagem</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="font-medium text-neutral-900">Datas</p>
                                <p className="text-sm text-neutral-500">{defaultCheckIn.toLocaleDateString('pt-BR')} - {defaultCheckOut.toLocaleDateString('pt-BR')}</p>
                                <Button variant="link" className="px-0 h-auto py-1 text-neutral-900 decoration-1 underline">Editar</Button>
                            </div>
                            <div>
                                <p className="font-medium text-neutral-900">Pet</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-xs">🐶</div>
                                    <span className="text-sm text-neutral-500">Seu Pet</span>
                                </div>
                                <Button variant="link" className="px-0 h-auto py-1 text-neutral-900 decoration-1 underline">Editar</Button>
                            </div>
                        </div>
                    </div>

                    <CheckoutForm accommodationId={accommodation.id} totalPrice={total} depositAmount={deposit} />
                </div>

                {/* Right Side: Order Summary Card */}
                <div className="w-full md:w-[350px] lg:w-[400px]">
                    <Card className="sticky top-24 shadow-lg border-neutral-200">
                        <CardContent className="p-6">
                            <div className="flex gap-4 pb-6 border-b">
                                <div className="w-24 h-24 bg-neutral-200 rounded-lg flex-shrink-0 overflow-hidden">
                                    {accommodation.primary_photo_url && (
                                        <img src={accommodation.primary_photo_url} alt="Hotel" className="w-full h-full object-cover" />
                                    )}
                                </div>
                                <div className="flex flex-col justify-between py-1">
                                    <div>
                                        <span className="text-xs text-neutral-500 font-medium uppercase tracking-wider block mb-1">Acomodação Inteira</span>
                                        <h3 className="font-semibold text-neutral-900 leading-tight line-clamp-2">{accommodation.title}</h3>
                                    </div>
                                    <div className="flex items-center text-sm font-medium mt-2">
                                        <span className="text-amber-600 mr-1">⭐</span> 4.9
                                        <span className="text-neutral-400 font-normal ml-1">(128)</span>
                                    </div>
                                </div>
                            </div>

                            <div className="py-6 border-b">
                                <h3 className="text-lg font-semibold mb-4 text-neutral-900">Detalhes do Preço</h3>
                                <div className="space-y-3 font-medium text-neutral-600">
                                    <div className="flex justify-between">
                                        <span>R$ {accommodation.base_price_per_night} x {nights} noites</span>
                                        <span>R$ {total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Deposit focus display */}
                            <div className="py-6 pt-4">
                                <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                                    <div className="flex justify-between font-bold text-lg text-primary mb-1">
                                        <span>Pagar Agora (Sinal)</span>
                                        <span>R$ {deposit.toFixed(2)}</span>
                                    </div>
                                    <p className="text-xs text-primary/80">O pagamento será debitado no seu cartão de crédito informado.</p>
                                </div>

                                <div className="flex justify-between items-center text-neutral-500 font-medium text-sm mt-4 px-2">
                                    <span>Pagar ao Anfitrião depois</span>
                                    <span>R$ {(total - deposit).toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="mt-2 text-xs text-neutral-500 flex items-center justify-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-green-600" /> Transação Segura via Stripe
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
