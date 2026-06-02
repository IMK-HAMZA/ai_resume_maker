import { create } from "zustand";

declare global {
    interface Window {
        puter: {
            auth: {
                getUser: () => Promise<any>;
                isSignedIn: () => Promise<boolean>;
                signIn: () => Promise<void>;
                signOut: () => Promise<void>;
            };
            fs: {
                write: (path: string, data: string | File | Blob) => Promise<any>;
                read: (path: string) => Promise<Blob>;
                upload: (file: File[] | Blob[]) => Promise<any>;
                delete: (path: string) => Promise<void>;
                readdir: (path: string) => Promise<any[] | undefined>;
            };
            ai: {
                chat: (
                    prompt: any,
                    imageURL?: any,
                    testMode?: boolean,
                    options?: any
                ) => Promise<any>;
                img2txt: (image: string | File | Blob, testMode?: boolean) => Promise<string>;
            };
            kv: {
                get: (key: string) => Promise<string | null>;
                set: (key: string, value: string) => Promise<boolean>;
                delete: (key: string) => Promise<boolean>;
                list: (pattern: string, returnValues?: boolean) => Promise<any[]>;
                flush: () => Promise<boolean>;
            };
        };
    }
}

interface PuterStore {
    isLoading: boolean;
    error: string | null;
    puterReady: boolean;
    auth: {
        user: any | null;
        isAuthenticated: boolean;
        signIn: () => Promise<void>;
        signOut: () => Promise<void>;
        refreshUser: () => Promise<void>;
        checkAuthStatus: () => Promise<boolean>;
        getUser: () => any | null;
    };
    fs: {
        write: (path: string, data: string | File | Blob) => Promise<any>;
        read: (path: string) => Promise<Blob | undefined>;
        upload: (file: File[] | Blob[]) => Promise<any>;
        delete: (path: string) => Promise<void>;
        readDir: (path: string) => Promise<any[] | undefined>;
    };
    ai: {
        chat: (prompt: any, imageURL?: any, testMode?: boolean, options?: any) => Promise<any>;
        feedback: (path: string, message: string) => Promise<any>;
        img2txt: (image: string | File | Blob, testMode?: boolean) => Promise<string | undefined>;
    };
    kv: {
        get: (key: string) => Promise<string | null | undefined>;
        set: (key: string, value: string) => Promise<boolean | undefined>;
        delete: (key: string) => Promise<boolean | undefined>;
        list: (pattern: string, returnValues?: boolean) => Promise<any[] | undefined>;
        flush: () => Promise<boolean | undefined>;
    };
    init: () => void;
    clearError: () => void;
}

const getPuter = (): typeof window.puter | null =>
    typeof window !== "undefined" && window.puter ? window.puter : null;

export const usePuterStore = create<PuterStore>((set, get) => {
    
    const setError = (msg: string) => {
        set({
            error: msg,
            isLoading: false,
        });
    };

    const checkAuthStatus = async (): Promise<boolean> => {
        const puter = getPuter();
        if (!puter) return false;

        set({ isLoading: true, error: null });
        try {
            const isSignedIn = await puter.auth.isSignedIn();
            const user = isSignedIn ? await puter.auth.getUser() : null;
            
            set((state) => ({
                auth: {
                    ...state.auth,
                    user,
                    isAuthenticated: isSignedIn,
                },
                isLoading: false,
            }));
            return isSignedIn;
        } catch (err) {
            setError("Auth check failed");
            return false;
        }
    };

    const signIn = async () => {
        const puter = getPuter();
        if (!puter) return setError("Puter.js not available");
        try {
            await puter.auth.signIn();
            await checkAuthStatus();
        } catch (err) {
            setError("Sign in failed");
        }
    };

    const signOut = async () => {
        const puter = getPuter();
        if (!puter) return setError("Puter.js not available");
        try {
            await puter.auth.signOut();
            set((state) => ({
                auth: { ...state.auth, user: null, isAuthenticated: false },
                isLoading: false,
            }));
        } catch (err) {
            setError("Sign out failed");
        }
    };

    const feedback = async (path: string, message: string) => {
        const puter = getPuter();
        if (!puter) {
            setError("Puter.js not available");
            return;
        }

        // Using openai/gpt-4o for maximum reliability and multimodal capability
        return puter.ai.chat(
            [
                {
                    role: "user",
                    content: [
                        { type: "file", puter_path: path },
                        { type: "text", text: message },
                    ],
                },
            ],
            { model: "openai/gpt-4o" } 
        );
    };

    const init = () => {
        if (getPuter()) {
            set({ puterReady: true });
            checkAuthStatus();
            return;
        }

        const interval = setInterval(() => {
            if (getPuter()) {
                clearInterval(interval);
                set({ puterReady: true });
                checkAuthStatus();
            }
        }, 100);

        setTimeout(() => {
            clearInterval(interval);
            if (!getPuter()) setError("Puter.js load timeout");
        }, 10000);
    };

    return {
        isLoading: false,
        error: null,
        puterReady: false,
        auth: {
            user: null,
            isAuthenticated: false,
            signIn,
            signOut,
            refreshUser: async () => { await checkAuthStatus(); },
            checkAuthStatus,
            getUser: () => get().auth.user,
        },
        fs: {
            write: (path, data) => getPuter()!.fs.write(path, data),
            read: (path) => getPuter()!.fs.read(path),
            readDir: (path) => getPuter()!.fs.readdir(path),
            upload: (files) => getPuter()!.fs.upload(files),
            delete: (path) => getPuter()!.fs.delete(path),
        },
        ai: {
            chat: (p, i, t, o) => getPuter()!.ai.chat(p, i, t, o),
            feedback,
            img2txt: (img, test) => getPuter()!.ai.img2txt(img, test),
        },
        kv: {
            get: (k) => getPuter()!.kv.get(k),
            set: (k, v) => getPuter()!.kv.set(k, v),
            delete: (k) => getPuter()!.kv.delete(k),
            list: (p, r) => getPuter()!.kv.list(p, r),
            flush: () => getPuter()!.kv.flush(),
        },
        init,
        clearError: () => set({ error: null }),
    };
});