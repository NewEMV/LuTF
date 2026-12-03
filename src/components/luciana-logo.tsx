import Image from "next/image";
import { cn } from "@/lib/utils";

export const LucianaLogo = ({ className }: { className?: string }) => (
    <>
        <Image
            src="/images/logo-light.png"
            alt="Luciana Telles Psicologia"
            width={220}
            height={74}
            className={cn("h-10 md:h-12 w-auto object-contain dark:hidden", className)}
            priority
        />
        <Image
            src="/images/logo-dark.png"
            alt="Luciana Telles Psicologia"
            width={220}
            height={74}
            className={cn("h-10 md:h-12 w-auto object-contain hidden dark:block", className)}
            priority
        />
    </>
);
