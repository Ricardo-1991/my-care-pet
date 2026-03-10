"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { processCheckout } from "@/actions/checkout";

export default function CheckoutForm({
    accommodationId,
    totalPrice,
    depositAmount
}: {
    accommodationId: string,
    totalPrice: number,
    depositAmount: number
}) {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        formData.append("accommodationId", accommodationId);
        formData.append("totalPrice", totalPrice.toString());
        formData.append("depositAmount", depositAmount.toString());

        const result = await processCheckout(formData);

        if (result.error) {
            toast.error("Erro na reserva", { description: result.error });
            setLoading(false);
        } else {
            toast.success("Reserva Solicitada!", { description: "Estaremos redirecionando você..." });
            // The redirect is handled in the server action if successful? No, let's redirect here on the client if we didn't redirect on the server.
            // Wait, our processCheckout doesn't redirect. It just revalidates path.
            setTimeout(() => {
                window.location.href = "/dashboard/tutor";
            }, 1500);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="mb-8">
                <h2 className="text-xl font-semibold mb-6">Pagar com Cartão (Sinal)</h2>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="cardNumber">Número do Cartão</Label>
                        <Input id="cardNumber" name="cardNumber" placeholder="0000 0000 0000 0000" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="expiry">Validade</Label>
                            <Input id="expiry" name="expiry" placeholder="MM/AA" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cvc">CVC</Label>
                            <Input id="cvc" name="cvc" placeholder="123" required />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome impresso no cartão</Label>
                        <Input id="name" name="name" placeholder="NOME SOBRENOME" required />
                    </div>
                </div>
            </div>

            <hr className="my-8" />

            <div className="space-y-4 mb-8">
                <h3 className="font-semibold text-lg">Regras importantes</h3>
                <p className="text-sm text-neutral-600">
                    O anfitrião tem até 24h para aceitar. Caso recuse, você será estornado integralmente em 1 dia útil. O valor restante (R$ {(totalPrice - depositAmount).toFixed(2)}) deve ser pago diretamente ao anfitrião no dia.
                </p>
            </div>

            <Button type="submit" size="lg" disabled={loading} className="w-full md:w-auto px-10 h-14 text-lg bg-primary hover:bg-primary/90 text-white font-bold">
                {loading ? "Processando..." : `Confirmar Reserva e Pagar R$ ${depositAmount.toFixed(2)}`}
            </Button>
        </form>
    );
}
