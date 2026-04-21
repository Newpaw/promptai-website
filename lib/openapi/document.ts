import { siteConfig } from "@/content/site";

const validationIssueSchema = {
  type: "object",
  properties: {
    path: { type: "string", example: "title" },
    message: { type: "string", example: "Published articles need a title with at least 8 characters" }
  },
  required: ["path", "message"]
};

const errorSchema = {
  type: "object",
  properties: {
    error: { type: "string", example: "Invalid article payload" },
    issues: {
      type: "array",
      items: validationIssueSchema
    }
  },
  required: ["error"]
};

const faqItemSchema = {
  type: "object",
  properties: {
    question: { type: "string", minLength: 6, maxLength: 220 },
    answer: { type: "string", minLength: 12, maxLength: 1200 }
  },
  required: ["question", "answer"]
};

const articlePayloadSchema = {
  type: "object",
  properties: {
    title: { type: "string", minLength: 1, maxLength: 140, example: "Jak zavest AI asistenta ve firme" },
    slug: {
      type: "string",
      minLength: 3,
      maxLength: 120,
      pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
      example: "jak-zavest-ai-asistenta"
    },
    excerpt: { type: "string", maxLength: 320 },
    seoTitle: { type: "string", maxLength: 160 },
    metaDescription: { type: "string", maxLength: 320 },
    coverImage: { type: "string", example: "/uploads/article-cover.webp" },
    body: { type: "string", maxLength: 120000, description: "Markdown body content." },
    author: { type: "string", minLength: 2, maxLength: 80, example: "tym-promptai" },
    tags: {
      type: "array",
      maxItems: 12,
      items: { type: "string", minLength: 2, maxLength: 40 },
      example: ["AI strategie", "automatizace"]
    },
    category: { type: "string", minLength: 1, maxLength: 80, example: "AI strategie" },
    status: { type: "string", enum: ["draft", "published", "archived"], default: "draft" },
    featured: { type: "boolean", default: false },
    publishedAt: { type: "string", format: "date-time" },
    canonicalUrl: { type: "string", example: "/clanky/jak-zavest-ai-asistenta" },
    ogImage: { type: "string", example: "/uploads/article-og.webp" },
    faqItems: {
      type: "array",
      maxItems: 12,
      items: faqItemSchema
    },
    noindex: { type: "boolean", default: false }
  },
  required: ["title", "slug", "excerpt", "seoTitle", "metaDescription", "body", "author", "tags", "category"]
};

const articleSchema = {
  allOf: [
    articlePayloadSchema,
    {
      type: "object",
      properties: {
        id: { type: "string", format: "uuid" },
        updatedAt: { type: "string", format: "date-time" },
        readonly: {
          type: "boolean",
          description: "True for seed articles stored in source code and exposed as read-only in admin."
        }
      },
      required: ["id", "updatedAt"]
    }
  ]
};

const mediaAssetSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string", example: "cover-1776805092069.webp" },
    url: { type: "string", example: "/uploads/cover-1776805092069.webp" },
    mimeType: { type: "string", example: "image/webp" },
    size: { type: "integer", example: 245760 },
    createdAt: { type: "string", format: "date-time" },
    type: {
      type: "string",
      description: "Compatibility alias for mimeType used by admin UI.",
      example: "image/webp"
    }
  },
  required: ["id", "name", "url", "mimeType", "size", "createdAt"]
};

const articleResponse = {
  description: "Article response",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          article: articleSchema
        },
        required: ["article"]
      }
    }
  }
};

const errorResponse = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: errorSchema
    }
  }
});

export function getOpenApiDocument() {
  return {
    openapi: "3.0.3",
    info: {
      title: "PromptAI REST API",
      version: "1.0.0",
      description:
        "OpenAPI description for PromptAI website article, media and admin endpoints. Write endpoints require either an admin session cookie or a scoped API key in the x-api-key header."
    },
    servers: [
      {
        url: siteConfig.url,
        description: "Configured public site URL"
      },
      {
        url: "http://localhost:3000",
        description: "Local Docker or Next.js server"
      }
    ],
    tags: [
      { name: "Articles", description: "Create, edit, publish and list articles." },
      { name: "Media", description: "Upload and list image/video assets." },
      { name: "Admin", description: "Admin login, session and credential management." }
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "x-api-key",
          description:
            "Scoped article API key. Configure ARTICLE_API_KEYS outside the repository. Example scopes: articles:read, articles:write, articles:publish, articles:delete, media:read, media:write."
        },
        AdminCookie: {
          type: "apiKey",
          in: "cookie",
          name: "promptai_admin",
          description: "HttpOnly admin session cookie returned by POST /api/admin/login."
        },
        HmacSignature: {
          type: "apiKey",
          in: "header",
          name: "x-signature",
          description:
            "Optional sha256 HMAC signature when ARTICLE_HMAC_SECRET is configured. The signature is computed over the raw request body."
        }
      },
      schemas: {
        ArticlePayload: articlePayloadSchema,
        Article: articleSchema,
        FaqItem: faqItemSchema,
        MediaAsset: mediaAssetSchema,
        ValidationIssue: validationIssueSchema,
        Error: errorSchema,
        AdminLoginRequest: {
          type: "object",
          properties: {
            username: { type: "string", example: "admin" },
            password: { type: "string", format: "password" }
          },
          required: ["username", "password"]
        },
        AdminCredentialsUpdateRequest: {
          type: "object",
          properties: {
            currentPassword: { type: "string", format: "password" },
            username: { type: "string", minLength: 2, maxLength: 120 },
            newPassword: { type: "string", format: "password", minLength: 12, maxLength: 300 }
          },
          required: ["currentPassword", "username", "newPassword"]
        }
      }
    },
    paths: {
      "/api/articles": {
        get: {
          tags: ["Articles"],
          summary: "List articles",
          description:
            "Returns published articles by default. Admin UI can pass includeDrafts=1 to include drafts and archived articles.",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          parameters: [
            {
              name: "includeDrafts",
              in: "query",
              schema: { type: "string", enum: ["1"] },
              description: "Include draft and archived articles."
            },
            {
              name: "status",
              in: "query",
              schema: { type: "string", enum: ["draft", "published", "archived"] },
              description: "Filter by article status."
            }
          ],
          responses: {
            "200": {
              description: "Article list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      articles: { type: "array", items: articleSchema }
                    },
                    required: ["articles"]
                  }
                }
              }
            },
            "401": errorResponse("Invalid API key or missing admin session"),
            "403": errorResponse("Scope, IP or HTTPS policy denied"),
            "429": errorResponse("Rate limit exceeded")
          }
        },
        post: {
          tags: ["Articles"],
          summary: "Create article",
          description:
            "Creates a runtime article in SQLite. Drafts may be incomplete; published articles must pass stricter publication checks.",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ArticlePayload" }
              }
            }
          },
          responses: {
            "201": articleResponse,
            "400": errorResponse("Invalid JSON"),
            "401": errorResponse("Invalid API key or missing admin session"),
            "403": errorResponse("Scope, IP or HTTPS policy denied"),
            "409": errorResponse("Article slug already exists"),
            "422": errorResponse("Invalid article payload"),
            "429": errorResponse("Rate limit exceeded")
          }
        }
      },
      "/api/articles/{id}": {
        get: {
          tags: ["Articles"],
          summary: "Get article by id",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": articleResponse,
            "401": errorResponse("Invalid API key or missing admin session"),
            "404": errorResponse("Article not found")
          }
        },
        put: {
          tags: ["Articles"],
          summary: "Update article",
          description: "Updates an existing runtime article. Seed articles are read-only from the admin UI.",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ArticlePayload" }
              }
            }
          },
          responses: {
            "200": articleResponse,
            "400": errorResponse("Invalid JSON"),
            "401": errorResponse("Invalid API key or missing admin session"),
            "404": errorResponse("Article not found"),
            "409": errorResponse("Article slug already exists"),
            "422": errorResponse("Invalid article payload"),
            "429": errorResponse("Rate limit exceeded")
          }
        },
        delete: {
          tags: ["Articles"],
          summary: "Archive article",
          description: "Soft-deletes an article by moving it to archived status.",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": articleResponse,
            "401": errorResponse("Invalid API key or missing admin session"),
            "404": errorResponse("Article not found"),
            "429": errorResponse("Rate limit exceeded")
          }
        }
      },
      "/api/articles/{id}/publish": {
        post: {
          tags: ["Articles"],
          summary: "Publish article",
          description:
            "Publishes an article after validating title, excerpt, SEO title, meta description, body length and tags.",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": articleResponse,
            "401": errorResponse("Invalid API key or missing admin session"),
            "404": errorResponse("Article not found"),
            "422": errorResponse("Article is not ready to publish"),
            "429": errorResponse("Rate limit exceeded")
          }
        }
      },
      "/api/articles/{id}/unpublish": {
        post: {
          tags: ["Articles"],
          summary: "Move article back to draft",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": articleResponse,
            "401": errorResponse("Invalid API key or missing admin session"),
            "404": errorResponse("Article not found"),
            "429": errorResponse("Rate limit exceeded")
          }
        }
      },
      "/api/media": {
        get: {
          tags: ["Media"],
          summary: "List media assets",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          responses: {
            "200": {
              description: "Media list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      media: { type: "array", items: mediaAssetSchema }
                    },
                    required: ["media"]
                  }
                }
              }
            },
            "401": errorResponse("Invalid API key or missing admin session"),
            "429": errorResponse("Rate limit exceeded")
          }
        },
        post: {
          tags: ["Media"],
          summary: "Upload media",
          description: "Uploads jpg, png, webp, gif, svg, mp4 or webm files up to 20 MB.",
          security: [{ ApiKeyAuth: [] }, { AdminCookie: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  properties: {
                    file: {
                      type: "string",
                      format: "binary"
                    }
                  },
                  required: ["file"]
                }
              }
            }
          },
          responses: {
            "201": {
              description: "Uploaded media",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { media: mediaAssetSchema },
                    required: ["media"]
                  }
                }
              }
            },
            "401": errorResponse("Invalid API key or missing admin session"),
            "413": errorResponse("File too large"),
            "415": errorResponse("Unsupported media type"),
            "422": errorResponse("Missing file field"),
            "429": errorResponse("Rate limit exceeded")
          }
        }
      },
      "/api/admin/login": {
        post: {
          tags: ["Admin"],
          summary: "Admin login",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AdminLoginRequest" }
              }
            }
          },
          responses: {
            "200": {
              description: "Admin session cookie is set",
              headers: {
                "Set-Cookie": {
                  schema: { type: "string" },
                  description: "promptai_admin HttpOnly session cookie"
                }
              },
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: {
                        type: "object",
                        properties: { username: { type: "string" } },
                        required: ["username"]
                      }
                    },
                    required: ["user"]
                  }
                }
              }
            },
            "401": errorResponse("Invalid username or password"),
            "422": errorResponse("Invalid login payload"),
            "500": errorResponse("Admin configuration error")
          }
        }
      },
      "/api/admin/session": {
        get: {
          tags: ["Admin"],
          summary: "Get current admin session",
          security: [{ AdminCookie: [] }],
          responses: {
            "200": {
              description: "Authenticated session",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      authenticated: { type: "boolean", example: true },
                      user: {
                        type: "object",
                        properties: {
                          username: { type: "string" },
                          expiresAt: { type: "integer" }
                        },
                        required: ["username", "expiresAt"]
                      }
                    },
                    required: ["authenticated", "user"]
                  }
                }
              }
            },
            "401": errorResponse("No active admin session")
          }
        }
      },
      "/api/admin/logout": {
        post: {
          tags: ["Admin"],
          summary: "Admin logout",
          security: [{ AdminCookie: [] }],
          responses: {
            "200": {
              description: "Session cookie cleared",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { ok: { type: "boolean", example: true } },
                    required: ["ok"]
                  }
                }
              }
            }
          }
        }
      },
      "/api/admin/credentials": {
        put: {
          tags: ["Admin"],
          summary: "Change admin username and password",
          security: [{ AdminCookie: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AdminCredentialsUpdateRequest" }
              }
            }
          },
          responses: {
            "200": {
              description: "Updated admin user",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: {
                        type: "object",
                        properties: { username: { type: "string" } },
                        required: ["username"]
                      }
                    },
                    required: ["user"]
                  }
                }
              }
            },
            "401": errorResponse("Current password is invalid or session is missing"),
            "422": errorResponse("Invalid credentials payload")
          }
        }
      },
      "/openapi.json": {
        get: {
          tags: ["Admin"],
          summary: "OpenAPI document",
          responses: {
            "200": {
              description: "OpenAPI JSON document",
              content: {
                "application/json": {
                  schema: { type: "object" }
                }
              }
            }
          }
        }
      }
    }
  };
}
