"use client";

import {
    FileText,
    Video,
    Link2,
    Presentation,
    Pencil,
    Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { openStudyLink } from "@/lib/study-link";

interface Props {
    content: any;

    role?: string;

    onEdit?: (content: any) => void;

    onDelete?: (content: any) => void;
}

export function LessonContentCard({
    content,
    role,
    onEdit,
    onDelete,
}: Props) {

    function getIcon() {
        switch (content.type) {
            case "VIDEO":
                return (
                    <Video className="h-5 w-5" />
                );

            case "PDF":
                return (
                    <FileText className="h-5 w-5" />
                );

            case "SLIDE":
                return (
                    <Presentation className="h-5 w-5" />
                );

            case "LINK":
                return (
                    <Link2 className="h-5 w-5" />
                );

            default:
                return (
                    <FileText className="h-5 w-5" />
                );
        }
    }

    function handleOpen() {
        return openStudyLink(
            content.file_links?.url ?? content.url,
            role !== "TEACHER" && content.exam_id ? content.id : undefined
        );
    }

    return (
        <div
            className="
                flex
                items-center
                justify-between
                rounded-lg
                border
                p-4
                hover:bg-muted/40
            "
        >

            {/* ================================================= */}
            {/* RESOURCE */}
            {/* ================================================= */}

            <button
                type="button"
                className="
                    flex
                    min-w-0
                    flex-1
                    items-center
                    gap-4
                    text-left
                    rounded-lg
                    outline-none
                    focus-visible:ring-2
                    focus-visible:ring-primary
                "
                onClick={handleOpen}
            >

                <div
                    className="
                        shrink-0
                        rounded-lg
                        bg-primary/10
                        p-2
                        text-primary
                    "
                >
                    {getIcon()}
                </div>

                <div className="min-w-0">

                    <div className="truncate font-medium">
                        {content.title}
                    </div>

                    <div className="text-sm text-muted-foreground">
                        {content.type}
                    </div>

                </div>

            </button>

            {/* ================================================= */}
            {/* TEACHER ACTIONS */}
            {/* ================================================= */}

            {role === "TEACHER" && (

                <div className="ml-4 flex shrink-0 gap-2">

                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                            onEdit?.(content)
                        }
                    >
                        <Pencil className="h-4 w-4" />
                    </Button>

                    <Button
                        size="icon"
                        variant="ghost"
                        className="text-red-500"
                        onClick={() =>
                            onDelete?.(content)
                        }
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>

                </div>

            )}

        </div>
    );
}