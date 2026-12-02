/**
 * HomePage.tsx
 * @author Lucas Cunningham
 */

/**
 * HomePage
 *
 * Introduces the application and explains the algorithms.
 *
 * @returns {JSX.Element} The home page's welcome section.
 */

const ExtLink = ({
    href,
    children,
}: {
    href: string;
    children: React.ReactNode;
}) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-400 hover:underline"
    >
        {children}
    </a>
);

export function ResourcePage() {
    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-4xl font-bold tracking-tight text-foreground">
                    Resources Used
                </h2>
            </section>

            <section id="third-party-resources">
                <table>
                    <thead>
                        <tr>
                            <th>Resource</th>
                            <th>Description</th>
                            <th>Licence</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <ExtLink href="https://www.openstreetmap.org/">
                                    OpenStreetMap
                                </ExtLink>
                            </td>
                            <td>
                                Open, community-maintained map data covering the
                                whole world
                            </td>
                            <td>
                                <ExtLink href="https://opendatacommons.org/licenses/odbl/">
                                    ODbL
                                </ExtLink>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                <ExtLink href="https://github.com/gboeing/osmnx">
                                    OSMnx
                                </ExtLink>
                            </td>
                            <td>
                                Python package for downloading, modelling,
                                analysing and visualising street networks from
                                OpenStreetMap
                            </td>
                            <td>MIT</td>
                        </tr>
                    </tbody>
                </table>

                <ul className="list-disc pl-6 space-y-2">
                    <li>
                        <strong>OpenStreetMap</strong> data is free to use under
                        the Open Database License.{" "}
                        <em>© OpenStreetMap contributors</em>.
                    </li>
                    <li>
                        <strong>OSMnx</strong> connects this project to
                        OpenStreetMap. It retrieves street networks and converts
                        them into graphs that the A* algorithm can search.
                    </li>
                </ul>
            </section>
        </div>
    );
}
