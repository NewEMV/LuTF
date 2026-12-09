import type { Metadata } from 'next';
import { getPostBySlug } from '@/lib/blog';
import { BlogPostClient } from './blog-post-client';

const SITE_URL = 'https://www.lucianatelles-psi.com.br';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;

    try {
        const post = await getPostBySlug(slug);

        if (!post) {
            return {
                title: 'Blog | Luciana Telles Ferri',
            };
        }

        const title = post.metaTitle || post.title;
        const description =
            post.metaDescription ||
            post.excerpt ||
            'Artigo do blog de Luciana Telles Ferri | Psicologia';
        const image = post.coverImage || `${SITE_URL}/images/Hero.webp`;
        const url = `${SITE_URL}/blog/${post.slug}`;

        return {
            title,
            description,
            openGraph: {
                type: 'article',
                locale: 'pt_BR',
                url,
                siteName: 'Luciana Telles Ferri | Psicologia',
                title,
                description,
                images: [
                    {
                        url: image,
                        alt: post.coverImageAlt || post.title,
                    },
                ],
            },
            twitter: {
                card: 'summary_large_image',
                title,
                description,
                images: [image],
            },
        };
    } catch (error) {
        console.error('Erro ao gerar metadata do post:', error);
        return {
            title: 'Blog | Luciana Telles Ferri',
        };
    }
}

export default function BlogPostPage() {
    return <BlogPostClient />;
}
