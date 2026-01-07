import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Получаем роль из localStorage или используем по умолчанию
const getUserRole = () => {
  return localStorage.getItem('userRole') || 'OPERATOR';
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_URL}/api`,
    prepareHeaders: (headers) => {
      const role = getUserRole();
      headers.set('X-User-Role', role);
      return headers;
    },
  }),
  tagTypes: ['Patients', 'Beds', 'Rooms', 'Wards', 'Zones', 'Hospitals', 'Operators'],
  endpoints: (builder) => ({
    // Patients
    getPatients: builder.query<any[], void>({
      query: () => '/patients',
      providesTags: ['Patients'],
    }),
    getPatientsPaginated: builder.query<{ data: any[]; page: number; limit: number; total: number }, { page: number; limit: number }>({
      query: ({ page, limit }) => ({
        url: '/patients/paginated',
        params: { page, limit },
      }),
      providesTags: ['Patients'],
    }),
    createPatient: builder.mutation<any, any>({
      query: (body) => ({
        url: '/patients',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Patients', 'Beds', 'Rooms', 'Wards'],
    }),
    updatePatient: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/patients/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Patients', 'Beds', 'Rooms', 'Wards'],
    }),
    deletePatient: builder.mutation<void, number>({
      query: (id) => ({
        url: `/patients/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Patients', 'Beds', 'Rooms', 'Wards'],
    }),

    // Beds
    getBeds: builder.query<any[], void>({
      query: () => '/beds',
      providesTags: ['Beds'],
    }),
    getBedsPaginated: builder.query<{ data: any[]; page: number; limit: number; total: number }, { page: number; limit: number }>({
      query: ({ page, limit }) => ({
        url: '/beds/paginated',
        params: { page, limit },
      }),
      providesTags: ['Beds'],
    }),
    createBed: builder.mutation<any, any>({
      query: (body) => ({
        url: '/beds',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Beds'],
    }),
    updateBed: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/beds/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Beds'],
    }),
    deleteBed: builder.mutation<void, number>({
      query: (id) => ({
        url: `/beds/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Beds'],
    }),

    // Rooms
    getRooms: builder.query<any[], void>({
      query: () => '/rooms',
      providesTags: ['Rooms'],
    }),
    getRoomsPaginated: builder.query<{ data: any[]; page: number; limit: number; total: number }, { page: number; limit: number }>({
      query: ({ page, limit }) => ({
        url: '/rooms/paginated',
        params: { page, limit },
      }),
      providesTags: ['Rooms'],
    }),
    createRoom: builder.mutation<any, any>({
      query: (body) => ({
        url: '/rooms',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Rooms'],
    }),
    updateRoom: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/rooms/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Rooms'],
    }),
    deleteRoom: builder.mutation<void, number>({
      query: (id) => ({
        url: `/rooms/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Rooms'],
    }),

    // Wards
    getWards: builder.query<any[], void>({
      query: () => '/wards',
      providesTags: ['Wards'],
    }),
    getWardsPaginated: builder.query<{ data: any[]; page: number; limit: number; total: number }, { page: number; limit: number }>({
      query: ({ page, limit }) => ({
        url: '/wards/paginated',
        params: { page, limit },
      }),
      providesTags: ['Wards'],
    }),
    createWard: builder.mutation<any, any>({
      query: (body) => ({
        url: '/wards',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wards'],
    }),
    updateWard: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/wards/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Wards'],
    }),
    deleteWard: builder.mutation<void, number>({
      query: (id) => ({
        url: `/wards/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Wards'],
    }),

    // Zones
    getZones: builder.query<any[], void>({
      query: () => '/zones',
      providesTags: ['Zones'],
    }),
    createZone: builder.mutation<any, any>({
      query: (body) => ({
        url: '/zones',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Zones'],
    }),

    // Hospitals
    getHospitals: builder.query<any[], void>({
      query: () => '/hospitals',
      providesTags: ['Hospitals'],
    }),
    createHospital: builder.mutation<any, any>({
      query: (body) => ({
        url: '/hospitals',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Hospitals'],
    }),

    // Distribution
    assignPatients: builder.mutation<any, void>({
      query: () => ({
        url: '/distribution/assign',
        method: 'POST',
      }),
      invalidatesTags: ['Patients', 'Beds'],
    }),
    getStatistics: builder.query<any, void>({
      query: () => '/distribution/statistics',
    }),

    // Reports
    downloadExcelReport: builder.mutation<Blob, void>({
      query: () => ({
        url: '/reports/excel',
        responseHandler: (response) => response.blob(),
      }),
    }),

    // Operators
    getOperators: builder.query<any[], void>({
      query: () => '/operators',
      providesTags: ['Operators'],
    }),
    getOperatorsPaginated: builder.query<{ data: any[]; page: number; limit: number; total: number }, { page: number; limit: number }>({
      query: ({ page, limit }) => ({
        url: '/operators/paginated',
        params: { page, limit },
      }),
      providesTags: ['Operators'],
    }),
    createOperator: builder.mutation<any, any>({
      query: (body) => ({
        url: '/operators',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Operators'],
    }),
    updateOperator: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/operators/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Operators'],
    }),
    deleteOperator: builder.mutation<void, number>({
      query: (id) => ({
        url: `/operators/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Operators'],
    }),
  }),
});

export const {
  useGetPatientsQuery,
  useGetPatientsPaginatedQuery,
  useCreatePatientMutation,
  useUpdatePatientMutation,
  useDeletePatientMutation,
  useGetBedsQuery,
  useGetBedsPaginatedQuery,
  useCreateBedMutation,
  useUpdateBedMutation,
  useDeleteBedMutation,
  useGetRoomsQuery,
  useGetRoomsPaginatedQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useGetWardsQuery,
  useGetWardsPaginatedQuery,
  useCreateWardMutation,
  useUpdateWardMutation,
  useDeleteWardMutation,
  useGetZonesQuery,
  useCreateZoneMutation,
  useGetHospitalsQuery,
  useCreateHospitalMutation,
  useAssignPatientsMutation,
  useGetStatisticsQuery,
  useDownloadExcelReportMutation,
  useGetOperatorsQuery,
  useGetOperatorsPaginatedQuery,
  useCreateOperatorMutation,
  useUpdateOperatorMutation,
  useDeleteOperatorMutation,
} = api;
