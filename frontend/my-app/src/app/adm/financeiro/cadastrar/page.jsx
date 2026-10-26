import { Suspense } from "react";
import FormReceitaFinanceira from "../../../components/formReceitaFinanceira/FormReceitaFinanceira";

export default function CadastrarReceitaFinanceiraPage() {
    return (
        <Suspense fallback={<div className="p-6 text-sm text-[#8b7b76]">Carregando formulário...</div>}>
            <FormReceitaFinanceira />
        </Suspense>
    );
}