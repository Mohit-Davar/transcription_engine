export interface JsonApiResource {
    id: string | number;
    type: string;
    attributes: Record<string, any>;
    links?: Record<string, string>;
    relationships?: Record<string, any>;
}

export interface JsonApiError {
    status: string;
    title: string;
    detail?: string;
    source?: {
        pointer?: string;
        parameter?: string;
    };
}

export interface JsonApiResponse {
    data?: JsonApiResource | JsonApiResource[];
    errors?: JsonApiError[];
    meta?: Record<string, any>;
    links?: Record<string, string>;
    included?: JsonApiResource[];
}

export const formatResource = (data: any, type: string): JsonApiResource => {
    const { id, ...attributes } = data;
    return {
        id: id ? String(id) : 'new',
        type,
        attributes
    };
};

export const successResponse = (data: any, type: string, meta?: Record<string, any>): JsonApiResponse => {
    return {
        data: formatResource(data, type),
        meta: {
            ...meta,
            timestamp: new Date().toISOString()
        }
    };
};

export const collectionResponse = (data: any[], type: string, meta?: Record<string, any>): JsonApiResponse => {
    return {
        data: data.map(item => formatResource(item, type)),
        meta: {
            ...meta,
            count: data.length,
            timestamp: new Date().toISOString()
        }
    };
};

export const errorResponse = (status: number, title: string, detail?: string, pointer?: string): JsonApiResponse => {
    return {
        errors: [
            {
                status: String(status),
                title,
                detail,
                ...(pointer ? { source: { pointer } } : {})
            }
        ]
    };
};

export const validationErrorResponse = (errors: any[]): JsonApiResponse => {
    return {
        errors: errors.map(err => ({
            status: '400',
            title: 'Validation Error',
            detail: err.message,
            source: {
                pointer: `/data/attributes/${err.path.join('/')}`
            }
        }))
    };
};
