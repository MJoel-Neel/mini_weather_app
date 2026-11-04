import error404 from '@/assets/404/404.svg'
import { Button } from '@/components/ui/button'
import { MoveUpLeft } from 'lucide-react'
import { useNavigate } from "react-router";

export default function NotFound() {

    const navigate = useNavigate();

    return <div className="text-card-foreground
    rounded-lg w-full mx-auto md:w-7/10 lg:w-5/10 h-100 relative">
        {error404 ? <div className="z-20 absolute  inset-0">
            <img src={error404 || undefined} alt=""
                loading="lazy"
                className="z-10 border-none absolute w-full h-full
                object-cover inset-0" />
        </div>
            :
            <div className="flex place-items-center
        absolute inset-1/2">
                <h1 className="trabsform font-extrabold
                -translate-x-1/2 text-9xl" >404</h1>
            </div>
        }
        <div className='absolute bottom-0 mt-10
         w-full justify-center flex p-2 z-30'>
            <Button variant="secondary"
                onClick={() => navigate(-1)}
                className='text-secondary-foreground text-xs
                border font-bold bg-secondary cursor-pointer'>
                <MoveUpLeft />
                GO BACK
            </Button>
        </div>
    </div>
}