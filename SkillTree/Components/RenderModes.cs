using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;

namespace SkillTree.Components;

public static class Modes
{
    /// <summary>Interaktiv am Server, ohne Vorab-Rendern (die Seite lädt ihre Daten erst mit der Verbindung).</summary>
    public static readonly IComponentRenderMode Server = new InteractiveServerRenderMode(prerender: false);
}
