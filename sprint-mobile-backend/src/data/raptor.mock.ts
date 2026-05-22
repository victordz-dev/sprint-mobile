import { VehicleResponse } from '../types';

export const raptorMock: VehicleResponse = {
  brand: "Ford",
  model: "Ranger Raptor",
  version: "3.0L V6 26MY",
  specifications: [
    {
      categoryName: "Engine & Transmission",
      items: [
        { label: "Peso em ordem de marchas", value: "2357 kg" },
        { label: "Cilindrada", value: "3.0 L" },
        { label: "Potência", value: "250 cv" },
        { label: "Torque", value: "600 Nm" },
        { label: "Economia de Combustível", value: "9.55 km/l" },
        { label: "Transmissão Automática", value: "Sim" },
        { label: "Motor Flex vs Gasolina", value: "vazio / não disponível" },
        { label: "Tecnologia turbo", value: "Sim" },
        { label: "Quantidade de marchas", value: "10" },
        { label: "Motor Diesel", value: "Sim" },
        { label: "E-Shifter (Manopla eletrônica)", value: "Sim" }
      ]
    },
    {
      categoryName: "Wheels",
      items: [
        { label: "Liga leve", value: "Sim" },
        { label: "Polegadas", value: "20\"" },
        { label: "Full Size Spare tires (same as vehicle base)", value: "Sim" },
        { label: "Estepe temporário", value: "vazio / não disponível" }
      ]
    },
    {
      categoryName: "Connectivity",
      items: [
        { label: "Loja de Aplicativos", value: "Sim" },
        { label: "Destravamento/Travamento das portas", value: "Sim" },
        { label: "Ignição Rota (com agendamento ou não)", value: "Sim" },
        { label: "Localização do Veículo", value: "Sim" },
        { label: "Vehicle Health and Alerts (+Veh Status)", value: "Sim" },
        { label: "Wi-Fi Hotspot", value: "vazio / não disponível" }
      ]
    }
  ]
};

export const emptyVehicleMock = (brand: string, model: string, version: string): VehicleResponse => {
  return {
    brand,
    model,
    version,
    specifications: raptorMock.specifications.map(category => ({
      categoryName: category.categoryName,
      items: category.items.map(item => ({
        label: item.label,
        value: "vazio / não disponível"
      }))
    }))
  };
};
