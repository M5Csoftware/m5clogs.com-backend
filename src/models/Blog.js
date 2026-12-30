import mongoose from "mongoose";

const BlogBlockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "paragraph",
        "subheading",
        "list",
        "callout",
        "image",
        "heading",
        "divider",
        "slideshow",
        "table",
      ],
    },
    text: { type: String },
    items: { type: [String], default: undefined },
    style: { type: String },
    src: { type: String },
    alt: { type: String },
    caption: { type: String },
    layout: { type: String },
    images: {
      type: [
        new mongoose.Schema(
          {
            src: { type: String, required: true },
            alt: { type: String },
            caption: { type: String },
          },
          { _id: false },
        ),
      ],
      default: undefined,
    },
    buttonText: { type: String },
    buttonLink: { type: String },
    tableData: { type: [[String]], default: undefined },
  },
  { _id: false },
);

const BlogSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, trim: true, default: "guides" },
    icon: { type: String, default: "✈️" },
    tag: { type: String, required: true, trim: true, default: "Export Guides" },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    readTime: { type: String, default: "5 min" },
    thumbClass: { type: String, default: "thumb-featured" },
    featured: { type: Boolean, default: false },
    publishedDate: { type: String, default: "" },
    bannerImage: { type: String, trim: true },
    bannerImageAlt: { type: String, trim: true },
    mobileBannerImage: { type: String, trim: true },
    mobileBannerImageAlt: { type: String, trim: true },
    previewImage: { type: String, trim: true },
    previewImageAlt: { type: String, trim: true },
    author: {
      name: { type: String, default: "M5C Logistics Team" },
      avatarInitials: { type: String, default: "M5C" },
    },
    content: { type: [BlogBlockSchema], default: [] },
  },
  { timestamps: true },
);

export const Blog = mongoose.models.Blog || mongoose.model("Blog", BlogSchema);
