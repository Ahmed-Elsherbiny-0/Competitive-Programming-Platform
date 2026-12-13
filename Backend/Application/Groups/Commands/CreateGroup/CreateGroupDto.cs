using Application.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Commands.CreateGroup
{
    public record CreateGroupDto(
        string Name,
        string? Description,
        PhotoDto? Photo
    );
}
