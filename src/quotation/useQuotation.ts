import { useEffect, useReducer } from 'react';
import { createQuotation, quotationReducer } from './state.ts';
const DRAFT_KEY = 'varni-draft-v2';
function restore() {
    try {
        return createQuotation(JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'));
    }
    catch {
        return createQuotation();
    }
}
/** React adapter. Only the draft is persisted; selection and undo are temporary. */
export function useQuotation(onStorageError: (message: string) => void) {
    const [state, dispatch] = useReducer(quotationReducer, undefined, restore);
    useEffect(() => {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(state.draft));
        }
        catch {
            onStorageError('This browser could not save your quotation. Check available storage.');
        }
    }, [state.draft, onStorageError]);
    return { state, dispatch };
}
