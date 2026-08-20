import type { GridPayload } from "@/lib/types"

export const demoPayload: GridPayload = {
  columns: [
    { id: "name", label: "Name" },
    { id: "status", label: "Status" },
    { id: "city", label: "City" },
    { id: "owner", label: "Owner" },
  ],
  rows: [
    { id: "1", name: "Acme", status: "Open", city: "Berlin", owner: "Ada" },
    { id: "2", name: "Northwind", status: "Open", city: "Hamburg", owner: "Linus" },
    { id: "3", name: "Contoso", status: "Pending", city: "Munich", owner: "Grace" },
    { id: "4", name: "Initech", status: "Closed", city: "Cologne", owner: "Alan" },
    { id: "5", name: "Umbrella", status: "Open", city: "Frankfurt", owner: "Barbara" },
    { id: "6", name: "Hooli", status: "Pending", city: "Stuttgart", owner: "Ken" },
    { id: "7", name: "Pied Piper", status: "Open", city: "Leipzig", owner: "Richard" },
    { id: "8", name: "Massive Dynamic", status: "Closed", city: "Dresden", owner: "Nina" },
    { id: "9", name: "Soylent", status: "Open", city: "Bremen", owner: "Otto" },
    { id: "10", name: "Wayne", status: "Pending", city: "Düsseldorf", owner: "Bruce" },
    { id: "11", name: "Stark", status: "Open", city: "Hannover", owner: "Tony" },
    { id: "12", name: "Oscorp", status: "Closed", city: "Nuremberg", owner: "Norman" },
  ],
}
