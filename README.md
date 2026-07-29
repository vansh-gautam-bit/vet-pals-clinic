# Paw Print Records

Veterinary Patient Management System Frontend Prompt

Build a modern, responsive, production-ready web application for my Veterinary Patient Management System.

The backend is already completed using FastAPI. I will provide the complete OpenAPI (Swagger) JSON specification for all API endpoints.

The OpenAPI specification is the single source of truth.

Do NOT create any mock APIs, fake endpoints, placeholder backend logic, or dummy data.

Only use the endpoints, request bodies, response models, authentication flow, and schemas that exist in the provided OpenAPI specification.

If a feature is not supported by the backend, do not generate it.

Tech Stack

Use:

 React

 TypeScript

 Vite

 Tailwind CSS

 React Router

 Axios

 React Hook Form

 Zod

 TanStack Query (React Query)

 Lucide React Icons

 shadcn/ui components

Use a clean, scalable, production-ready folder structure with reusable components and best practices.

API Integration

The provided OpenAPI JSON is the only source of truth.

Automatically generate strongly typed API integrations from the schema.

 Use Axios with interceptors.

 Create reusable API service files.

 Implement CRUD operations only for the endpoints defined in the OpenAPI specification.

 Do not invent new routes.

 Do not rename endpoints.

 Do not assume missing functionality.

Keep the backend base URL configurable using environment variables.

Example:

VITE_API_BASE_URL=https://your-backend-url.onrender.com

Authentication

Implement authentication exactly as defined in the FastAPI backend.

 Login page

 JWT authentication

 Store the access token securely

 Automatically attach the Bearer token to authenticated requests

 Redirect unauthenticated users to Login

 Logout functionality

 Handle expired or invalid tokens gracefully

 Display appropriate error messages returned by the backend

Do not assume additional authentication endpoints that are not present in the OpenAPI specification.

Application Layout

Create a professional healthcare dashboard with:

 Responsive sidebar

 Top navigation bar

 Dashboard page

 Responsive layout for desktop, tablet and mobile

 Modern SaaS-style UI

 Clean typography

 Rounded cards

 Professional blue, white and light grey healthcare colour palette

 Smooth transitions and subtle animations

Dashboard

Design a beautiful dashboard that uses the available backend APIs.

Display summary cards only for data that can be retrieved using existing endpoints.

Examples include:

 Total Owners

 Total Pets

 Total Visits

If statistics endpoints are unavailable, compute counts from the fetched collections rather than inventing new API endpoints.

Include:

 Recent pets

 Recent visits

 Quick action buttons

 Search shortcut

 Loading skeletons

 Empty states

Owners Module

Implement only using the backend endpoints.

Features:

 List owners

 Search (client-side if backend search is unavailable)

 Pagination (backend if available, otherwise client-side)

 View owner details

 Create owner

 Edit owner

 Soft delete or delete according to backend behaviour

 Confirmation dialogs

 Validation using backend schema

Pets Module

Implement only using the backend APIs.

Features:

 List pets

 View pet details

 Create pet

 Update pet

 Delete or soft delete according to backend implementation

 Display owner information

 Search

 Filters only if supported by the backend

 Pagination according to backend support

Visits Module

Implement only using the available Visit endpoints.

Features:

 List visits

 View visit details

 Create visit

 Update visit

 Delete visit (only if supported)

 Display pet information

 Display visit history

 Status indicators if available in the API

Forms

Use:

 React Hook Form

 Zod validation

 Inline validation messages

 Disable submit while loading

 Proper success and error notifications

 Reset form after successful submission where appropriate

Error Handling

Implement:

 Global API error handler

 Axios interceptors

 Loading states

 Empty states

 Toast notifications

 404 page

 Network error handling

 Graceful handling of backend validation errors

Display backend validation messages whenever available.

UI Components

Create reusable components such as:

 Sidebar

 Navbar

 Data Table

 Search Bar

 Pagination

 Loading Skeleton

 Modal Dialog

 Confirmation Dialog

 Empty State

 Status Badge

 Protected Route

 API Error Component

Code Quality

Generate:

 Clean architecture

 Reusable hooks

 Modular folder structure

 Reusable API layer

 Strict TypeScript

 Proper typing from the OpenAPI schema

 Production-ready React code

Follow React and TypeScript best practices.

Important Constraints

 Do not use mock data.

 Do not create fake endpoints.

 Do not invent backend features.

 Do not assume database fields that are not present in the API schema.

 Do not add Appointment, Medical Record, User Management, Role Management, Profile Management, or any other modules unless they are explicitly defined in the provided OpenAPI specification.

 Every page, form, model and API call must correspond exactly to the provided FastAPI OpenAPI schema.

 If a requested UI feature requires an endpoint that does not exist, omit the feature rather than creating fictional backend functionality.

{
  "openapi": "3.1.0",
  "info": {
    "title": "Veterinary Patient Management API",
    "version": "0.1.0"
  },
  "paths": {
    "/pets/": {
      "post": {
        "tags": [
          "Pets"
        ],
        "summary": "Create Pet",
        "operationId": "create_pet_pets__post",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/PetCreate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PetResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Pets"
        ],
        "summary": "Get All Pets",
        "operationId": "get_all_pets_pets__get",
        "parameters": [
          {
            "name": "species",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string",
              "title": "Species"
            }
          },
          {
            "name": "breed",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string",
              "title": "Breed"
            }
          },
          {
            "name": "min_age",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "title": "Min Age"
            }
          },
          {
            "name": "max_age",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "title": "Max Age"
            }
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string",
              "title": "Search"
            }
          },
          {
            "name": "sort_by",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string",
              "title": "Sort By"
            }
          },
          {
            "name": "sort_order",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string",
              "title": "Sort Order"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "default": 10,
              "title": "Limit"
            }
          },
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "default": 1,
              "title": "Page"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "$ref": "#/components/schemas/PetResponse"
                  },
                  "title": "Response Get All Pets Pets  Get"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/pets/{pet_id}": {
      "get": {
        "tags": [
          "Pets"
        ],
        "summary": "Get Pet",
        "operationId": "get_pet_pets__pet_id__get",
        "parameters": [
          {
            "name": "pet_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Pet Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PetResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Pets"
        ],
        "summary": "Update Pet",
        "operationId": "update_pet_pets__pet_id__put",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "pet_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Pet Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/PetUpdate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PetResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Pets"
        ],
        "summary": "Delete Pet",
        "operationId": "delete_pet_pets__pet_id__delete",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "pet_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Pet Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {

                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/visits/{pet_id}/visits": {
      "post": {
        "tags": [
          "visits"
        ],
        "summary": "Create Visit",
        "operationId": "create_visit_visits__pet_id__visits_post",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "pet_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Pet Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/VisitCreate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/VisitResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "visits"
        ],
        "summary": "Get Pet Visist",
        "operationId": "get_pet_visist_visits__pet_id__visits_get",
        "parameters": [
          {
            "name": "pet_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Pet Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": {
                    "$ref": "#/components/schemas/VisitResponse"
                  },
                  "title": "Response Get Pet Visist Visits  Pet Id  Visits Get"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/visits/{visit_id}": {
      "put": {
        "tags": [
          "visits"
        ],
        "summary": "Update Visit",
        "operationId": "update_visit_visits__visit_id__put",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "visit_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Visit Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/VisitUpdate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/VisitResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "visits"
        ],
        "summary": "Deleted Visit",
        "operationId": "deleted_visit_visits__visit_id__delete",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "visit_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Visit Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {

                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/owners/": {
      "get": {
        "tags": [
          "Owners"
        ],
        "summary": "Get All Owners",
        "operationId": "get_all_owners_owners__get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "items": {
                    "$ref": "#/components/schemas/OwnerResponse"
                  },
                  "type": "array",
                  "title": "Response Get All Owners Owners  Get"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Owners"
        ],
        "summary": "Create Owner",
        "operationId": "create_owner_owners__post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/OwnerCreate"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/OwnerResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ]
      }
    },
    "/owners/{owner_id}": {
      "get": {
        "tags": [
          "Owners"
        ],
        "summary": "Get Owner",
        "operationId": "get_owner_owners__owner_id__get",
        "parameters": [
          {
            "name": "owner_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Owner Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/OwnerResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Owners"
        ],
        "summary": "Update Owner",
        "operationId": "update_owner_owners__owner_id__put",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "owner_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Owner Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/OwnerUpdate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/OwnerResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Owners"
        ],
        "summary": "Delete Owner",
        "operationId": "delete_owner_owners__owner_id__delete",
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ],
        "parameters": [
          {
            "name": "owner_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer",
              "title": "Owner Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {

                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/auth/user-context": {
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "Get User Context",
        "operationId": "get_user_context_auth_user_context_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {

                }
              }
            }
          }
        },
        "security": [
          {
            "OAuth2PasswordBearer": []
          }
        ]
      }
    },
    "/auth/register": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "Create User",
        "operationId": "create_user_auth_register_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UserCreate"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UserResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/auth/login": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "Login User",
        "operationId": "login_user_auth_login_post",
        "requestBody": {
          "content": {
            "application/x-www-form-urlencoded": {
              "schema": {
                "$ref": "#/components/schemas/Body_login_user_auth_login_post"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {

                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/": {
      "get": {
        "tags": [
          "Json Page"
        ],
        "summary": "Root",
        "operationId": "root__get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {

                }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Body_login_user_auth_login_post": {
        "properties": {
          "grant_type": {
            "anyOf": [
              {
                "type": "string",
                "pattern": "^password$"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grant Type"
          },
          "username": {
            "type": "string",
            "title": "Username"
          },
          "password": {
            "type": "string",
            "format": "password",
            "title": "Password"
          },
          "scope": {
            "type": "string",
            "title": "Scope",
            "default": ""
          },
          "client_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Client Id"
          },
          "client_secret": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "format": "password",
            "title": "Client Secret"
          }
        },
        "type": "object",
        "required": [
          "username",
          "password"
        ],
        "title": "Body_login_user_auth_login_post"
      },
      "HTTPValidationError": {
        "properties": {
          "detail": {
            "items": {
              "$ref": "#/components/schemas/ValidationError"
            },
            "type": "array",
            "title": "Detail"
          }
        },
        "type": "object",
        "title": "HTTPValidationError"
      },
      "OwnerCreate": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "phone": {
            "type": "string",
            "title": "Phone"
          },
          "email": {
            "type": "string",
            "title": "Email"
          }
        },
        "type": "object",
        "required": [
          "name",
          "phone",
          "email"
        ],
        "title": "OwnerCreate"
      },
      "OwnerResponse": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "phone": {
            "type": "string",
            "title": "Phone"
          },
          "email": {
            "type": "string",
            "title": "Email"
          },
          "id": {
            "type": "integer",
            "title": "Id"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "title": "Updated At"
          }
        },
        "type": "object",
        "required": [
          "name",
          "phone",
          "email",
          "id",
          "created_at",
          "updated_at"
        ],
        "title": "OwnerResponse"
      },
      "OwnerUpdate": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "phone": {
            "type": "string",
            "title": "Phone"
          },
          "email": {
            "type": "string",
            "title": "Email"
          }
        },
        "type": "object",
        "required": [
          "name",
          "phone",
          "email"
        ],
        "title": "OwnerUpdate"
      },
      "PetCreate": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "species": {
            "type": "string",
            "title": "Species"
          },
          "breed": {
            "type": "string",
            "title": "Breed"
          },
          "age": {
            "type": "integer",
            "title": "Age"
          },
          "owner_id": {
            "type": "integer",
            "title": "Owner Id"
          }
        },
        "type": "object",
        "required": [
          "name",
          "species",
          "breed",
          "age",
          "owner_id"
        ],
        "title": "PetCreate"
      },
      "PetResponse": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "species": {
            "type": "string",
            "title": "Species"
          },
          "breed": {
            "type": "string",
            "title": "Breed"
          },
          "age": {
            "type": "integer",
            "title": "Age"
          },
          "owner_id": {
            "type": "integer",
            "title": "Owner Id"
          },
          "id": {
            "type": "integer",
            "title": "Id"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "title": "Updated At"
          }
        },
        "type": "object",
        "required": [
          "name",
          "species",
          "breed",
          "age",
          "owner_id",
          "id",
          "created_at",
          "updated_at"
        ],
        "title": "PetResponse"
      },
      "PetUpdate": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "species": {
            "type": "string",
            "title": "Species"
          },
          "breed": {
            "type": "string",
            "title": "Breed"
          },
          "age": {
            "type": "integer",
            "title": "Age"
          },
          "owner_id": {
            "type": "integer",
            "title": "Owner Id"
          }
        },
        "type": "object",
        "required": [
          "name",
          "species",
          "breed",
          "age",
          "owner_id"
        ],
        "title": "PetUpdate"
      },
      "UserCreate": {
        "properties": {
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "password": {
            "type": "string",
            "title": "Password"
          },
          "role": {
            "$ref": "#/components/schemas/UserRole"
          }
        },
        "type": "object",
        "required": [
          "name",
          "email",
          "password",
          "role"
        ],
        "title": "UserCreate"
      },
      "UserResponse": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "role": {
            "$ref": "#/components/schemas/UserRole"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "title": "Updated At"
          }
        },
        "type": "object",
        "required": [
          "id",
          "name",
          "email",
          "role",
          "created_at",
          "updated_at"
        ],
        "title": "UserResponse"
      },
      "UserRole": {
        "type": "string",
        "enum": [
          "ADMIN",
          "VET",
          "RECEPTIONIST"
        ],
        "title": "UserRole"
      },
      "ValidationError": {
        "properties": {
          "loc": {
            "items": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                }
              ]
            },
            "type": "array",
            "title": "Location"
          },
          "msg": {
            "type": "string",
            "title": "Message"
          },
          "type": {
            "type": "string",
            "title": "Error Type"
          },
          "input": {
            "title": "Input"
          },
          "ctx": {
            "type": "object",
            "title": "Context"
          }
        },
        "type": "object",
        "required": [
          "loc",
          "msg",
          "type"
        ],
        "title": "ValidationError"
      },
      "VisitCreate": {
        "properties": {
          "reason": {
            "type": "string",
            "title": "Reason"
          },
          "notes": {
            "type": "string",
            "title": "Notes"
          }
        },
        "type": "object",
        "required": [
          "reason",
          "notes"
        ],
        "title": "VisitCreate"
      },
      "VisitResponse": {
        "properties": {
          "reason": {
            "type": "string",
            "title": "Reason"
          },
          "notes": {
            "type": "string",
            "title": "Notes"
          },
          "id": {
            "type": "integer",
            "title": "Id"
          },
          "pet_id": {
            "type": "integer",
            "title": "Pet Id"
          },
          "visit_date": {
            "type": "string",
            "format": "date-time",
            "title": "Visit Date"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          }
        },
        "type": "object",
        "required": [
          "reason",
          "notes",
          "id",
          "pet_id",
          "visit_date",
          "created_at"
        ],
        "title": "VisitResponse"
      },
      "VisitUpdate": {
        "properties": {
          "reason": {
            "type": "string",
            "title": "Reason"
          },
          "notes": {
            "type": "string",
            "title": "Notes"
          },
          "visit_date": {
            "type": "string",
            "format": "date-time",
            "title": "Visit Date"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "title": "Updated At"
          }
        },
        "type": "object",
        "required": [
          "reason",
          "notes",
          "visit_date",
          "updated_at"
        ],
        "title": "VisitUpdate"
      }
    },
    "securitySchemes": {
      "OAuth2PasswordBearer": {
        "type": "oauth2",
        "flows": {
          "password": {
            "scopes": {

            },
            "tokenUrl": "/auth/login"
          }
        }
      }
    }
  }
}


reneder web link - https://veterinary-patient-management-api.onrender.com

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vet-pals-clinic.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ae1d4e9b-122a-4bd8-9264-b23ac7416bfb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
