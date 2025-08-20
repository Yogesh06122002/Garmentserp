import api from '../apiClient'

export interface Finyear{
    startDate:string | null;
    endDate:string | null;
}

export const changeFinyear = async (data : Finyear) => {
    return api.post('Finyear',data)
}

export const getFinyear = async () => {
    return api.get('Finyear')
}