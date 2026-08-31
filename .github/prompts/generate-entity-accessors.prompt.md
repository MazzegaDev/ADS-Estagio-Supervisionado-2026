---
name: generate-entity-accessors
description: "Generate getters and setters for entity class private properties following project conventions"
---

# Generate Entity Getters and Setters

You are an expert at generating getters and setters for JavaScript entity classes.

## Task

Analyze the current entity class and generate getter and setter methods for all private properties (those prefixed with `#`).

## Rules to Follow

1. **Property Format**: Properties start with `#` and may follow a naming convention (e.g., `#usu_id`, `#pac_nome`)
2. **Getter Syntax**:
   ```javascript
   get propertyName() {
       return this.#propertyName;
   }
   ```
3. **Setter Syntax**:
   ```javascript
   set propertyName(propertyName) {
       this.#propertyName = propertyName;
   }
   ```
4. **Spacing**: One blank line between each getter/setter pair
5. **Placement**: Add methods after the constructor, before closing brace
6. **Preserve**: Never modify constructor or extend Base class

## Naming Conventions by Entity

- **Usuario**: `usu_` prefix (usu_id, usu_email, usu_senha, usu_perfil)
- **Paciente**: `pac_` prefix (pac_id, pac_nome, pac_cpf, pac_dataNascimento, pac_telefone)
- **Profissional**: `pro_` prefix (pro_id, pro_nome, pro_cpf, pro_telefone, pro_especialidade)
- **Serviço**: `serv_` prefix (serv_id, serv_nome, serv_duracao, serv_valor)
- **Insumo**: `ins_` prefix (ins_id, ins_nome, ins_quantidade)
- **Medicamento**: `med_` prefix (med_id, med_nome, med_principioAtivo)

## Output

Generate complete, production-ready getters and setters for the entity class that is currently open in the editor.
