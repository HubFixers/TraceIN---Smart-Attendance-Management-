import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { FaRegArrowAltCircleDown, } from "react-icons/fa"

export function DepositModal() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="w-full bg-primary text-xs hover:bg-primary/90">
                    <FaRegArrowAltCircleDown className="mr-2" />
                    Dialog
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg  overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">

                    </DialogTitle>
                </DialogHeader>

                <div>

                </div>
            </DialogContent>
        </Dialog>
    )
}