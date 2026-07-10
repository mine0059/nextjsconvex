import { mutation, query } from './_generated/server';
import { ConvexError, v } from "convex/values";
import { authComponent } from './betterAuth/auth';
import { Doc } from './_generated/dataModel';

export const createPost = mutation({
  args: { title: v.string(), body: v.string() ,imageStorageId: v.id("_storage")},
  handler: async (ctx, args) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('User not authenticated');
    }
    const blogArticle = await ctx.db.insert('post', {
      title: args.title,
      body: args.body,
      authorId: user._id, // Replace with actual author ID
      imageStorageId: args.imageStorageId,
    });
    return blogArticle;
  }
});

export const getPosts = query({
  args: {},
  handler: async (ctx) => {
    const posts = await ctx.db.query('post').order('desc').collect();

    return await Promise.all(
      posts.map(async (post) => {
        const resolvedImageUrl = post.imageStorageId !== undefined ? await ctx.storage.getUrl(post.imageStorageId) : null;

        return {
          ...post,
          imageUrl: resolvedImageUrl,
        }
      })
    )
  },
});

export const generateImageUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('User not authenticated');
    }

    return await ctx.storage.generateUploadUrl();
  },
});

export const getPostById = query({
  args: {
    postId: v.string(),
  },
  handler: async (ctx, args) => {
    const normalizedId = ctx.db.normalizeId("post", args.postId);
    if (!normalizedId) {
      return null;
    }
    const post = await ctx.db.get(normalizedId);

    if(!post) {
      return null;
    }

    const resolvedImageUrl = post?.imageStorageId !== undefined
      ? await ctx.storage.getUrl(post.imageStorageId)
      : null;

    return {
      ...post,
      imageUrl: resolvedImageUrl,
    }
  }
});

interface searchResultTypes {
  _id: string;
  title: string;
  body: string;
}

export const searchPost = query({
  args: {
    term: v.string(),
    limit: v.number(),
  },
  handler: async (ctx, args) => {
    const limit = args.limit;

    const results: Array<searchResultTypes> = [];

    const seen = new Set();

    const pushDocs = async (docs: Array<Doc<'post'>>) => {
      for (const doc of docs) {
        if (seen.has(doc._id)) continue

        seen.add(doc._id);
        results.push({
          _id: doc._id,
          title: doc.title,
          body: doc.body,
        });

        if (results.length >= limit) break;
      }
    };

    const titleMatches = await ctx.db
      .query("post")
      .withSearchIndex("search_title", (q) => q.search("title", args.term))
      .take(limit);

    await pushDocs(titleMatches);

    if (results.length < limit) {
      const bodyMatches = await ctx.db
        .query("post")
        .withSearchIndex("search_body", (q) => q.search("body", args.term))
        .take(limit);

        await pushDocs(bodyMatches);
    }

    return results;
  },
})
