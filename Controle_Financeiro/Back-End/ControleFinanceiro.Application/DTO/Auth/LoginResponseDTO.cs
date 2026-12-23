using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ControleFinanceiro.Application.DTO.Auth
{
    public record LoginResponseDto(string Token, bool EmailConfirmado);
}
