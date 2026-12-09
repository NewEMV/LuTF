'use client';
import { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import imageCompression from 'browser-image-compression';
import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    List,
    ListOrdered,
    Heading1,
    Heading2,
    Heading3,
    Quote,
    Code,
    Undo,
    Redo,
    Link2,
    Unlink,
    ImagePlus,
    Loader2,
    AlignLeft,
    AlignCenter,
    AlignRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
    content: string;
    onChange: (html: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

const CustomImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            width: {
                default: '100%',
                parseHTML: (element) => element.getAttribute('data-width') || element.style.width || '100%',
                renderHTML: (attributes) => ({
                    'data-width': attributes.width || '100%',
                }),
            },
            align: {
                default: 'center',
                parseHTML: (element) => element.getAttribute('data-align') || 'center',
                renderHTML: (attributes) => ({
                    'data-align': attributes.align || 'center',
                }),
            },
        };
    },
    renderHTML({ HTMLAttributes }) {
        const width = HTMLAttributes['data-width'] || '100%';
        const align = HTMLAttributes['data-align'] || 'center';
        const layoutStyle =
            align === 'left'
                ? 'float: left; margin: 0.25rem 1.5rem 1rem 0;'
                : align === 'right'
                  ? 'float: right; margin: 0.25rem 0 1rem 1.5rem;'
                  : 'display: block; float: none; margin: 1.5rem auto;';

        return [
            'img',
            {
                ...HTMLAttributes,
                style: `width: ${width}; max-width: 100%; height: auto; ${layoutStyle}`,
            },
        ];
    },
});

export function RichTextEditor({
    content,
    onChange,
    placeholder = 'Escreva seu conteúdo aqui...',
    className,
    disabled = false,
}: RichTextEditorProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [showLinkInput, setShowLinkInput] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');
    const [, setSelectionTick] = useState(0);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
                link: {
                    openOnClick: false,
                    HTMLAttributes: {
                        target: '_blank',
                        rel: 'noopener noreferrer',
                        class: 'text-primary underline underline-offset-4 hover:opacity-80',
                    },
                },
            }),
            CustomImage.configure({
                inline: false,
                allowBase64: true,
                HTMLAttributes: {
                    class: 'rounded-xl my-6 shadow-md cursor-pointer',
                },
            }),
        ],
        content,
        editorProps: {
            attributes: {
                class: cn(
                    'prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none focus:outline-none min-h-[300px] p-4 dark:prose-invert flow-root',
                    disabled && 'opacity-50 cursor-not-allowed'
                ),
            },
        },
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        onSelectionUpdate: () => {
            setSelectionTick((t) => t + 1);
        },
        editable: !disabled,
    });

    if (!editor) {
        return null;
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setUploadingImage(true);
            const compressedFile = await imageCompression(file, {
                maxSizeMB: 2,
                maxWidthOrHeight: 1600,
                useWebWorker: true,
            });
            const fileName = `${Date.now()}-${file.name}`;
            const storageRef = ref(storage, `posts/inline/${fileName}`);
            await uploadBytes(storageRef, compressedFile);
            const downloadURL = await getDownloadURL(storageRef);

            editor.chain().focus().setImage({ src: downloadURL, alt: file.name }).run();
        } catch (err) {
            console.error('Erro ao enviar imagem no editor:', err);
            alert('Erro ao enviar imagem. Tente novamente.');
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleOpenLinkInput = () => {
        const previousUrl = editor.getAttributes('link').href || '';
        setLinkUrl(previousUrl);
        setShowLinkInput((prev) => !prev);
    };

    const handleApplyLink = () => {
        const trimmed = linkUrl.trim();
        if (!trimmed) {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else {
            const href = /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('mailto:')
                ? trimmed
                : `https://${trimmed}`;
            editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
        }
        setShowLinkInput(false);
        setLinkUrl('');
    };

    const MenuButton = ({
        onClick,
        active,
        disabled,
        icon: Icon,
        label,
    }: {
        onClick: () => void;
        active?: boolean;
        disabled?: boolean;
        icon: any;
        label: string;
    }) => (
        <Button
            type="button"
            variant={active ? 'default' : 'ghost'}
            size="sm"
            onClick={onClick}
            disabled={disabled}
            className={cn('h-8 w-8 p-0', active && 'bg-primary text-primary-foreground')}
            title={label}
        >
            <Icon className="h-4 w-4" />
        </Button>
    );

    return (
        <div className={cn('border border-border rounded-lg overflow-hidden bg-card', className)}>
            {/* Toolbar */}
            <div className="flex items-center gap-1 p-2 border-b border-border bg-muted/50 flex-wrap">
                <MenuButton
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    active={editor.isActive('bold')}
                    disabled={!editor.can().chain().focus().toggleBold().run()}
                    icon={Bold}
                    label="Negrito"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    active={editor.isActive('italic')}
                    disabled={!editor.can().chain().focus().toggleItalic().run()}
                    icon={Italic}
                    label="Itálico"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    active={editor.isActive('underline')}
                    disabled={!editor.can().chain().focus().toggleUnderline().run()}
                    icon={UnderlineIcon}
                    label="Sublinhado"
                />

                <Separator orientation="vertical" className="mx-1 h-6" />

                <MenuButton
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    active={editor.isActive('heading', { level: 1 })}
                    icon={Heading1}
                    label="Título 1"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    active={editor.isActive('heading', { level: 2 })}
                    icon={Heading2}
                    label="Título 2"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    active={editor.isActive('heading', { level: 3 })}
                    icon={Heading3}
                    label="Título 3"
                />

                <Separator orientation="vertical" className="mx-1 h-6" />

                <MenuButton
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    active={editor.isActive('bulletList')}
                    icon={List}
                    label="Lista"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    active={editor.isActive('orderedList')}
                    icon={ListOrdered}
                    label="Lista Numerada"
                />

                <Separator orientation="vertical" className="mx-1 h-6" />

                <MenuButton
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    active={editor.isActive('blockquote')}
                    icon={Quote}
                    label="Citação"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    active={editor.isActive('codeBlock')}
                    icon={Code}
                    label="Bloco de Código"
                />

                <Separator orientation="vertical" className="mx-1 h-6" />

                <MenuButton
                    onClick={handleOpenLinkInput}
                    active={editor.isActive('link') || showLinkInput}
                    icon={Link2}
                    label="Inserir ou Editar Link"
                />
                {editor.isActive('link') && (
                    <MenuButton
                        onClick={() => editor.chain().focus().unsetLink().run()}
                        icon={Unlink}
                        label="Remover Link"
                    />
                )}
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled || uploadingImage}
                    className="h-8 w-8 p-0"
                    title="Inserir Imagem no Texto"
                >
                    {uploadingImage ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <ImagePlus className="h-4 w-4" />
                    )}
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                />

                <Separator orientation="vertical" className="mx-1 h-6" />

                <MenuButton
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().chain().focus().undo().run()}
                    icon={Undo}
                    label="Desfazer"
                />
                <MenuButton
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().chain().focus().redo().run()}
                    icon={Redo}
                    label="Refazer"
                />
            </div>

            {showLinkInput && (
                <div className="flex items-center gap-2 p-2 border-b border-border bg-muted/30">
                    <Input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleApplyLink();
                            } else if (e.key === 'Escape') {
                                setShowLinkInput(false);
                            }
                        }}
                        placeholder="https://exemplo.com"
                        className="h-8 text-sm"
                        autoFocus
                    />
                    <Button type="button" size="sm" onClick={handleApplyLink} className="h-8">
                        Aplicar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowLinkInput(false)}
                        className="h-8"
                    >
                        Cancelar
                    </Button>
                </div>
            )}

            {editor.isActive('image') && (
                <div className="flex items-center gap-2 p-2 border-b border-border bg-muted/30 flex-wrap text-xs">
                    <span className="font-medium text-muted-foreground mr-1">Imagem:</span>
                    {(['25%', '50%', '75%', '100%'] as const).map((w) => {
                        const currentWidth = editor.getAttributes('image').width || '100%';
                        return (
                            <Button
                                key={w}
                                type="button"
                                size="sm"
                                variant={currentWidth === w ? 'default' : 'outline'}
                                onClick={() => editor.chain().focus().updateAttributes('image', { width: w }).run()}
                                className="h-7 px-2 text-xs"
                            >
                                {w}
                            </Button>
                        );
                    })}
                    <Separator orientation="vertical" className="mx-1 h-5" />
                    <MenuButton
                        onClick={() => editor.chain().focus().updateAttributes('image', { align: 'left' }).run()}
                        active={editor.getAttributes('image').align === 'left'}
                        icon={AlignLeft}
                        label="Alinhar à Esquerda"
                    />
                    <MenuButton
                        onClick={() => editor.chain().focus().updateAttributes('image', { align: 'center' }).run()}
                        active={(editor.getAttributes('image').align || 'center') === 'center'}
                        icon={AlignCenter}
                        label="Centralizar"
                    />
                    <MenuButton
                        onClick={() => editor.chain().focus().updateAttributes('image', { align: 'right' }).run()}
                        active={editor.getAttributes('image').align === 'right'}
                        icon={AlignRight}
                        label="Alinhar à Direita"
                    />
                </div>
            )}

            {/* Editor */}
            <EditorContent editor={editor} className="bg-background" />

            {/* Character count (opcional) */}
            <div className="px-4 py-2 text-xs text-muted-foreground border-t border-border bg-muted/30">
                {editor.storage.characterCount?.characters() || 0} caracteres
            </div>

            {showLinkInput && (
                <div className="flex items-center gap-2 p-2 border-b border-border bg-muted/30">
                    <Input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleApplyLink();
                            } else if (e.key === 'Escape') {
                                setShowLinkInput(false);
                            }
                        }}
                        placeholder="https://exemplo.com"
                        className="h-8 text-sm"
                        autoFocus
                    />
                    <Button type="button" size="sm" onClick={handleApplyLink} className="h-8">
                        Aplicar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowLinkInput(false)}
                        className="h-8"
                    >
                        Cancelar
                    </Button>
                </div>
            )}
        </div>
    );
}
