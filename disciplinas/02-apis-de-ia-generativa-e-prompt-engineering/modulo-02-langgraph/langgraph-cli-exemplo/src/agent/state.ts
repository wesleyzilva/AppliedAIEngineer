import { MessagesValue, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

export const GraphState = new StateSchema({
  // Mensagens acumulam o histórico e permitem ao Studio exibir a interface de Chat.
  messages: MessagesValue,
  // command seleciona a rota; output guarda a resposta produzida nesta execução.
  command: z.enum(["upper", "lower", "help", "unknown"]).default("unknown"),
  output: z.string().default(""),
});
